import { Injectable } from '@nestjs/common';
import { AreasService } from '../areas/areas.service.js';
import { FerramentasService } from '../ferramentas/ferramentas.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateCasoDeUsoDto } from './dto/create-caso-de-uso.dto.js';
import type { StatusCasoDeUso } from './dto/listar-casos-de-uso.dto.js';

const camposCasoDeUso = {
  id: true,
  titulo: true,
  descricao: true,
  area_id: true,
  ferramenta_id: true,
  tipo_informacao: true,
  status: true,
  areas: { select: { id: true, nome: true } },
  ferramentas: { select: { id: true, nome: true } },
} as const;

@Injectable()
export class CasosDeUsoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly areasService: AreasService,
    private readonly ferramentasService: FerramentasService,
  ) {}

  listar(status?: StatusCasoDeUso) {
    return this.prisma.casos_de_uso.findMany({
      where: status === undefined ? {} : { status },
      orderBy: { id: 'asc' },
      select: camposCasoDeUso,
    });
  }

  async criar(dados: CreateCasoDeUsoDto) {
    await this.areasService.buscar(dados.area_id);
    await this.ferramentasService.buscar(dados.ferramenta_id);

    return this.prisma.casos_de_uso.create({
      data: {
        titulo: dados.titulo,
        descricao: dados.descricao,
        area_id: dados.area_id,
        ferramenta_id: dados.ferramenta_id,
        tipo_informacao: dados.tipo_informacao,
        status: 'RASCUNHO',
      },
      select: camposCasoDeUso,
    });
  }
}
