import { BansService } from './bans.service';

describe('BansService', () => {
  let service: BansService;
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
    service = new BansService(mockRepo as any);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
