import { Body, Controller, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { CasoDeUsoIdPipe } from './caso-de-uso-id.pipe.js';
import { CasosDeUsoService } from './casos-de-uso.service.js';
import { CreateCasoDeUsoDto } from './dto/create-caso-de-uso.dto.js';
import { ListarCasosDeUsoDto } from './dto/listar-casos-de-uso.dto.js';
import { RevisarCasoDeUsoDto } from './dto/revisar-caso-de-uso.dto.js';
import { UpdateCasoDeUsoDto } from './dto/update-caso-de-uso.dto.js';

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

  @Get(':id')
  buscar(@Param('id', ParseIntPipe, CasoDeUsoIdPipe) id: number) {
    return this.casosDeUsoService.buscar(id);
  }

  @Post(':id/submeter')
  @HttpCode(200)
  submeter(@Param('id', ParseIntPipe, CasoDeUsoIdPipe) id: number) {
    return this.casosDeUsoService.submeter(id);
  }

  @Post(':id/aprovar')
  @HttpCode(200)
  aprovar(@Param('id', ParseIntPipe, CasoDeUsoIdPipe) id: number, @Body() dados: RevisarCasoDeUsoDto) {
    return this.casosDeUsoService.aprovar(id, dados);
  }

  @Post(':id/rejeitar')
  @HttpCode(200)
  rejeitar(@Param('id', ParseIntPipe, CasoDeUsoIdPipe) id: number, @Body() dados: RevisarCasoDeUsoDto) {
    return this.casosDeUsoService.rejeitar(id, dados);
  }

  @Patch(':id')
  editar(@Param('id', ParseIntPipe, CasoDeUsoIdPipe) id: number, @Body() dados: UpdateCasoDeUsoDto) {
    return this.casosDeUsoService.editar(id, dados);
  }
}
