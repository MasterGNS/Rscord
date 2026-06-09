import { GuildsController } from './guilds.controller';

describe('GuildsController', () => {
  let controller: GuildsController;
  const mockService: any = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new GuildsController(mockService as any);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
