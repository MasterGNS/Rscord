import { ChannelsService } from './channels.service';

describe('ChannelsService', () => {
  let service: ChannelsService;
  const mockRepo: any = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    find: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ChannelsService(mockRepo as any);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
