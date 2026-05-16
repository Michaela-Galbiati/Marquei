import { Test, TestingModule } from '@nestjs/testing';
import { ProfessionalServicesController } from './professional-services.controller';

describe('ProfessionalServicesController', () => {
  let controller: ProfessionalServicesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProfessionalServicesController],
    }).compile();

    controller = module.get<ProfessionalServicesController>(
      ProfessionalServicesController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
