import { diskStorage } from 'multer';
import { ImportsService } from './imports.service';
import { Test, TestingModule } from '@nestjs/testing';
import { ImportsController } from './imports.controller';

jest.mock('multer', () => {
  const actual = jest.requireActual('multer');
  actual.diskStorage = jest.fn(actual.diskStorage);
  return actual;
});

describe('ImportsController', () => {
  it('defers upload directory creation until a request', () => {
    expect(diskStorage).toHaveBeenCalledTimes(2);
    for (const [options] of jest.mocked(diskStorage).mock.calls) {
      expect(options?.destination).toEqual(expect.any(Function));
    }
  });

  let controller: ImportsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ImportsController],
      providers: [{ provide: ImportsService, useValue: {} }],
    }).compile();

    controller = module.get<ImportsController>(ImportsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
