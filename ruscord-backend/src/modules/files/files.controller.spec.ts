import { FilesController } from './files.controller';

describe('FilesController', () => {
  let controller: FilesController;
  const mockService: any = {
    uploadFile: jest.fn(),
    getFileUrl: jest.fn(),
    deleteFile: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new FilesController(mockService as any);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
