import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import {JwtService} from "@nestjs/jwt";
import { PrismaService } from '../prisma/prisma.service';

describe('AuthService', () => {
  let service: AuthService;


  const mockJwtService = {};
  const mockPrismaService = {};

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AuthService,
      { provide: JwtService, useValue: mockJwtService },
      { provide: PrismaService, useValue: mockPrismaService },  
    ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
