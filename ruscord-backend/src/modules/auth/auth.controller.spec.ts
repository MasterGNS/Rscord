import { AuthController } from './auth.controller';

describe('AuthController', () => {
  let controller: AuthController;
  const mockService: any = {
    signUp: jest.fn(),
    logIn: jest.fn(),
    refreshToken: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new AuthController(mockService as any);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
