import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { CasosDeUsoService } from './casos-de-uso.service.js';
import { CreateCasoDeUsoDto } from './dto/create-caso-de-uso.dto.js';
import { ListarCasosDeUsoDto } from './dto/listar-casos-de-uso.dto.js';

@Controller('casos-de-uso')
export class CasosDeUsoController {
  constructor(private readonly casosDeUsoService: CasosDeUsoService) {}

  @Get()
  listar(@Query() filtros: ListarCasosDeUsoDto) {
    return this.casosDeUsoService.listar(filtros.status);
  }

  @Post()
  criar(@Body() dados: CreateCasoDeUsoDto) {
    return this.casosDeUsoService.criar(dados);
  }
}
