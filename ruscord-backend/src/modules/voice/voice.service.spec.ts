import { VoiceService } from './voice.service';

describe('VoiceService', () => {
  let service: VoiceService;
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
    service = new VoiceService(mockRepo as any);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
