import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { AreasService } from './areas.service.js';
import { CreateAreaDto } from './dto/create-area.dto.js';
import { UpdateAreaDto } from './dto/update-area.dto.js';

@Controller('areas')
export class AreasController {
  constructor(private readonly areasService: AreasService) {}

  @Get()
  listar() {
    return this.areasService.listar();
  }

  @Post()
  criar(@Body() dados: CreateAreaDto) {
    return this.areasService.criar(dados);
  }

  @Get(':id')
  buscar(@Param('id', ParseIntPipe) id: number) {
    return this.areasService.buscar(id);
  }

  @Patch(':id')
  atualizar(@Param('id', ParseIntPipe) id: number, @Body() dados: UpdateAreaDto) {
    return this.areasService.editar(id, dados);
  }
}
