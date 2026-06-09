import { BansController } from './bans.controller';

describe('BansController', () => {
  let controller: BansController;
  const mockService: any = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new BansController(mockService as any);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
