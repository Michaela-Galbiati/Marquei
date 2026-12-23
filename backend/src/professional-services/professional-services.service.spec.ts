import { PrismaService } from '../prisma/prisma.service';
import { Test, TestingModule } from '@nestjs/testing';
import { ProfessionalServicesService } from './professional-services.service';

describe('ProfessionalServicesService', () => {
  let service: ProfessionalServicesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProfessionalServicesService, { provide: PrismaService, useValue: {} }],
    }).compile();

    service = module.get<ProfessionalServicesService>(
      ProfessionalServicesService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
