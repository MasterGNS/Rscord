import { ChannelsController } from './channels.controller';

describe('ChannelsController', () => {
  let controller: ChannelsController;
  const mockService: any = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new ChannelsController(mockService as any);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
