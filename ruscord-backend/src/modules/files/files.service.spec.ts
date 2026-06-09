// Mock Minio before importing FilesService
jest.mock('minio', () => ({
  Client: jest.fn().mockImplementation(() => ({
    bucketExists: jest.fn().mockResolvedValue(false),
    makeBucket: jest.fn().mockResolvedValue(undefined),
    putObject: jest.fn().mockResolvedValue(undefined),
    presignedUrl: jest.fn().mockResolvedValue('http://presigned.example/file'),
    removeObject: jest.fn().mockResolvedValue(undefined),
  })),
}));

import { FilesService } from './files.service';

describe('FilesService', () => {
  let service: FilesService;
  const mockConfig: any = { get: jest.fn() };
  const mockRepo: any = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockConfig.get.mockImplementation((key: string) => {
      switch (key) {
        case 'MINIO_ENDPOINT':
          return '127.0.0.1';
        case 'MINIO_PORT':
          return '9000';
        case 'MINIO_USE_SSL':
          return 'false';
        case 'MINIO_ROOT_USER':
          return 'minio';
        case 'MINIO_ROOT_PASSWORD':
          return 'minio123';
        case 'MINIO_BUCKET':
          return 'test-bucket';
        default:
          return '';
      }
    });
    service = new FilesService(mockConfig as any, mockRepo as any);
  });

  it('onModuleInit ensures bucket exists', async () => {
    const Minio = require('minio');
    const clientInstance = (Minio.Client as jest.Mock).mock.results[0].value;
    clientInstance.bucketExists.mockResolvedValue(false);
    await service.onModuleInit();
    expect(clientInstance.bucketExists).toHaveBeenCalled();
    expect(clientInstance.makeBucket).toHaveBeenCalledWith(
      'test-bucket',
      'eu-west-1',
    );
  });

  it('uploadFile uploads and returns link', async () => {
    const Minio = require('minio');
    const clientInstance = (Minio.Client as jest.Mock).mock.results[0].value;
    const fakeFile = {
      buffer: Buffer.from('abc'),
      size: 3,
      originalname: 'a.txt',
      mimetype: 'text/plain',
    } as any;
    mockRepo.create.mockReturnValue({ meta: {} });
    mockRepo.save.mockResolvedValue({
      id: 'file-id',
      meta: { fileName: 'a-file.txt' },
    });
    mockRepo.findOne.mockResolvedValue({
      id: 'file-id',
      meta: { fileName: 'a-file.txt' },
    });

    const res = await service.uploadFile(fakeFile);
    expect(clientInstance.putObject).toHaveBeenCalled();
    expect(res.link).toBe('http://presigned.example/file');
    expect(res.file.id).toBe('file-id');
  });

  it('getFileUrl returns presigned url', async () => {
    const Minio = require('minio');
    const clientInstance = (Minio.Client as jest.Mock).mock.results[0].value;
    mockRepo.findOne.mockResolvedValue({
      id: 'file-id',
      meta: { fileName: 'f.txt' },
    });
    clientInstance.presignedUrl.mockResolvedValue(
      'http://presigned.example/f.txt',
    );
    const url = await service.getFileUrl('file-id');
    expect(clientInstance.presignedUrl).toHaveBeenCalled();
    expect(url).toBe('http://presigned.example/f.txt');
  });

  it('deleteFile calls removeObject', async () => {
    const Minio = require('minio');
    const clientInstance = (Minio.Client as jest.Mock).mock.results[0].value;
    await service.deleteFile('a-file');
    expect(clientInstance.removeObject).toHaveBeenCalledWith(
      'test-bucket',
      'a-file',
    );
  });
});
