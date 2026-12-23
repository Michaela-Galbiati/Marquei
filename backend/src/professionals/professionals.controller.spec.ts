import { ProfessionalsService } from './professionals.service';
import { Test, TestingModule } from '@nestjs/testing';
import { ProfessionalsController } from './professionals.controller';

describe('ProfessionalsController', () => {
  let controller: ProfessionalsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProfessionalsController],
      providers: [{ provide: ProfessionalsService, useValue: {} }],
    }).compile();

    controller = module.get<ProfessionalsController>(ProfessionalsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
