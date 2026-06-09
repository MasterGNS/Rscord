import { GuildsService } from './guilds.service';

describe('GuildsService', () => {
  let service: GuildsService;
  const mockRepo = () => ({
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    find: jest.fn(),
  });

  beforeEach(() => {
    jest.clearAllMocks();
    service = new GuildsService(
      mockRepo() as any,
      mockRepo() as any,
      mockRepo() as any,
      mockRepo() as any,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
