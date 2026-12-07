import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { FerramentasModule } from './ferramentas/ferramentas.module.js';
import { AreasModule } from './areas/areas.module.js';
import { CasosDeUsoModule } from './casos-de-uso/casos-de-uso.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    FerramentasModule,
    AreasModule,
    CasosDeUsoModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
