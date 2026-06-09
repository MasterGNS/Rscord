import { ParticipantsController } from './participants.controller';

describe('ParticipantsController', () => {
  let controller: ParticipantsController;
  const mockService: any = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new ParticipantsController(mockService as any);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
