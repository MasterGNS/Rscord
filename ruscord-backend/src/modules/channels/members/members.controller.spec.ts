import { MembersController } from './members.controller';

describe('MembersController', () => {
  let controller: MembersController;
  const mockService: any = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new MembersController(mockService as any);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
