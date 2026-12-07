import { Module } from '@nestjs/common';
import { FerramentasController } from './ferramentas.controller.js';
import { FerramentasService } from './ferramentas.service.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  imports: [PrismaModule],
  controllers: [FerramentasController],
  providers: [FerramentasService],
  exports: [FerramentasService],
})
export class FerramentasModule { }
