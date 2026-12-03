import { Test, TestingModule } from '@nestjs/testing';
import { GenresService } from './genres.service';
import { PrismaService } from '../prisma/prisma.service';

describe('GenresService', () => {
  let service: GenresService;

  //fake prisma service, enough for the service to be created
  const mockPrismaService = {};

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [GenresService,
      { provide: PrismaService, useValue: mockPrismaService }
      ],
    }).compile();

    service = module.get<GenresService>(GenresService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
