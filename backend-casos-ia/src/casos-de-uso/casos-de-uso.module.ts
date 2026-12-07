import { Module } from '@nestjs/common';
import { AreasModule } from '../areas/areas.module.js';
import { FerramentasModule } from '../ferramentas/ferramentas.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { CasosDeUsoController } from './casos-de-uso.controller.js';
import { CasosDeUsoService } from './casos-de-uso.service.js';

@Module({
  imports: [PrismaModule, AreasModule, FerramentasModule],
  controllers: [CasosDeUsoController],
  providers: [CasosDeUsoService],
})
export class CasosDeUsoModule {}
