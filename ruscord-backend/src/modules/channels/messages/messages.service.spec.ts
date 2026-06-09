import { NotFoundException } from '@nestjs/common';
import { MessagesService } from './messages.service';

describe('MessagesService', () => {
  let service: MessagesService;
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
    service = new MessagesService(mockRepo as any);
  });

  it('create stores message and returns it', async () => {
    mockRepo.create.mockReturnValue({ content: 'hi' });
    mockRepo.save.mockResolvedValue({ id: 'm1', content: 'hi' });
    const res = await service.create({} as any);
    expect(mockRepo.create).toHaveBeenCalled();
    expect(res.id).toBe('m1');
  });

  it('findOne throws when not found', async () => {
    mockRepo.findOne.mockResolvedValue(null);
    await expect(service.findOne('nope')).rejects.toThrow(NotFoundException);
  });

  it('remove returns deleted true on success', async () => {
    mockRepo.delete.mockResolvedValue({ affected: 1 });
    const res = await service.remove('m1');
    expect(res.deleted).toBe(true);
  });

  it('remove throws when not found', async () => {
    mockRepo.delete.mockResolvedValue({ affected: 0 });
    await expect(service.remove('m1')).rejects.toThrow(NotFoundException);
  });
});
