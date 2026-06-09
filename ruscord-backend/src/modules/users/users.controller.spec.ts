import { UsersController } from './users.controller';

describe('UsersController', () => {
  let controller: UsersController;
  const mockService: any = {
    createUser: jest.fn(),
    getUserbyUsername: jest.fn(),
    getUserbyId: jest.fn(),
    updateUser: jest.fn(),
    deleteUser: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new UsersController(mockService as any);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
