import * as bcrypt from 'bcrypt';
jest.mock('bcrypt');
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  const mockUsersService: any = {
    createUser: jest.fn(),
    getUserbyUsername: jest.fn(),
  };
  const mockJwtService: any = { signAsync: jest.fn() };
  const mockConfig: any = { get: jest.fn() };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AuthService(
      mockUsersService as any,
      mockJwtService as any,
      mockConfig as any,
    );
  });

  it('signUp returns tokens and user', async () => {
    const fakeUser = { id: 'u1', username: 'bob' };
    mockUsersService.createUser.mockResolvedValue({
      user: fakeUser,
      link: 'avatar',
    });
    mockJwtService.signAsync
      .mockResolvedValueOnce('access')
      .mockResolvedValueOnce('refresh');

    const res = await service.signUp({} as any, null);
    expect(res.user).toEqual(fakeUser);
    expect(res.accessToken).toBe('access');
    expect(res.refreshToken).toBe('refresh');
  });

  it('logIn returns tokens when credentials valid', async () => {
    const fakeUser = { id: 'u1', username: 'bob' };
    const fakeUserWithPass = { ...fakeUser, password: 'hashed' };
    mockUsersService.getUserbyUsername.mockResolvedValue({
      user: fakeUserWithPass,
    });
    (bcrypt as any).compare.mockResolvedValue(true);
    mockJwtService.signAsync
      .mockResolvedValueOnce('access')
      .mockResolvedValueOnce('refresh');

    const res = await service.logIn({
      username: 'bob',
      password: 'plain',
    } as any);
    expect(res.user).toEqual(fakeUser);
    expect(res.accessToken).toBe('access');
    expect(res.refreshToken).toBe('refresh');
  });

  it('refreshToken signs new tokens', async () => {
    mockJwtService.signAsync
      .mockResolvedValueOnce('access2')
      .mockResolvedValueOnce('refresh2');
    const res = await service.refreshToken('u1', 'bob');
    expect(res.accessToken).toBe('access2');
    expect(res.refreshToken).toBe('refresh2');
  });
});
