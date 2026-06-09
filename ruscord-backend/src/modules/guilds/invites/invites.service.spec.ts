import { InvitesService } from './invites.service';

describe('InvitesService', () => {
  let service: InvitesService;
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
    service = new InvitesService(mockRepo as any);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
