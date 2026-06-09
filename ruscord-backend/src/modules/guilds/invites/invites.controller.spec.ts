import { InvitesController } from './invites.controller';

describe('InvitesController', () => {
  let controller: InvitesController;
  const mockService: any = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new InvitesController(mockService as any);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
