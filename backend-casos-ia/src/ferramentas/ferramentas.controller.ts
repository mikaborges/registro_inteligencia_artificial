import { Body, Controller, Get, Post, BadRequestException, Param, ParseIntPipe, Patch } from '@nestjs/common';
import { FerramentasService } from './ferramentas.service.js';
import { CreateFerramentaDto } from './dto/create-ferramenta.dto.js';
import { UpdateFerramentaDto } from './dto/update-ferramento.dto.js';

@Controller('ferramentas')
export class FerramentasController {
    constructor(private readonly ferramentasService: FerramentasService) { }

    @Get()
    listar() {
        return this.ferramentasService.listar();

    }

    @Post()
    criar(@Body() dados: CreateFerramentaDto) {
        return this.ferramentasService.criar(dados);
    }

    @Get(':id')
    buscar(@Param('id', ParseIntPipe) id: number) {
        return this.ferramentasService.buscar(id);
    }

    @Patch(':id')
    atualizar(@Param('id', ParseIntPipe) id: number, @Body() dados: UpdateFerramentaDto) {
        return this.ferramentasService.editar(id, dados);
    }
    
}


