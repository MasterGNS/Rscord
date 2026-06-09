import { MessagesController } from './messages.controller';

describe('MessagesController', () => {
  let controller: MessagesController;
  const mockService: any = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new MessagesController(mockService as any);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
