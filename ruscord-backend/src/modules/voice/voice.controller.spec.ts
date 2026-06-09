import { VoiceController } from './voice.controller';

describe('VoiceController', () => {
  let controller: VoiceController;
  const mockService: any = {
    createWebRtcTransport: jest.fn(),
    connectTransport: jest.fn(),
    produce: jest.fn(),
    createConsumer: jest.fn(),
    closeTransport: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new VoiceController(mockService as any);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
