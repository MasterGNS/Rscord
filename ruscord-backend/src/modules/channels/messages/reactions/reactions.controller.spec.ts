import { ReactionsController } from './reactions.controller';

describe('ReactionsController', () => {
  let controller: ReactionsController;
  const mockService: any = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new ReactionsController(mockService as any);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
