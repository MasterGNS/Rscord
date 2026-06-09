import { MembersService } from './members.service';

describe('MembersService', () => {
  let service: MembersService;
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
    service = new MembersService(mockRepo as any);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
