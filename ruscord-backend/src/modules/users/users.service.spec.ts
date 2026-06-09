import * as bcrypt from 'bcrypt';
jest.mock('bcrypt');
import { HttpException } from '@nestjs/common';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;
  const mockRepo: any = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  const mockFilesService: any = {
    uploadFile: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new UsersService(mockRepo as any, mockFilesService as any);
  });

  it('createUser without avatar', async () => {
    (bcrypt as any).hash.mockResolvedValue('hashed');
    mockRepo.create.mockReturnValue({
      email: 'a',
      username: 'u',
      password: 'hashed',
    });
    mockRepo.save.mockResolvedValue({ id: 'id', email: 'a', username: 'u' });

    const res = await service.createUser(
      { email: 'a', username: 'u', password: 'p' } as any,
      null,
    );
    expect(mockRepo.create).toHaveBeenCalled();
    expect(mockRepo.save).toHaveBeenCalled();
    expect(res.message).toBe('success');
    expect(res.user.id).toBe('id');
    expect(res.link).toBeNull();
  });

  it('createUser with avatar', async () => {
    (bcrypt as any).hash.mockResolvedValue('hashed');
    mockFilesService.uploadFile.mockResolvedValue({
      link: 'link',
      file: { id: 'fid' },
    });
    mockRepo.create.mockReturnValue({
      email: 'a',
      username: 'u',
      password: 'hashed',
    });
    mockRepo.save.mockResolvedValue({
      id: 'id',
      email: 'a',
      username: 'u',
      avatar: { id: 'fid' },
    });

    const res = await service.createUser(
      { email: 'a', username: 'u', password: 'p' } as any,
      {
        buffer: Buffer.from('a'),
        size: 1,
        originalname: 'a',
        mimetype: 'image/png',
      } as any,
    );
    expect(mockFilesService.uploadFile).toHaveBeenCalled();
    expect(res.link).toBe('link');
    expect(res.user.id).toBe('id');
  });

  it('getUserbyUsername', async () => {
    mockRepo.findOne.mockResolvedValue({ id: 'id', username: 'u' });
    const r = await service.getUserbyUsername('u');
    expect(r.user.username).toBe('u');
  });

  it('updateUser success', async () => {
    mockRepo.update.mockResolvedValue({});
    const r = await service.updateUser('id', { username: 'nu' } as any);
    expect(r.userId).toBe('id');
  });

  it('deleteUser success', async () => {
    mockRepo.findOne.mockResolvedValue({ id: 'id' });
    mockRepo.remove.mockResolvedValue({ id: 'id' });
    const r = await service.deleteUser('id');
    expect(r.userId).toBe('id');
  });

  it('deleteUser not found throws', async () => {
    mockRepo.findOne.mockResolvedValue(null);
    await expect(service.deleteUser('id')).rejects.toThrow(HttpException);
  });
});
