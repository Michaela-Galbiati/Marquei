import { ProfessionalServicesService } from './professional-services.service';
import { Test, TestingModule } from '@nestjs/testing';
import { ProfessionalServicesController } from './professional-services.controller';

describe('ProfessionalServicesController', () => {
  let controller: ProfessionalServicesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProfessionalServicesController],
      providers: [{ provide: ProfessionalServicesService, useValue: {} }],
    }).compile();

    controller = module.get<ProfessionalServicesController>(
      ProfessionalServicesController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
