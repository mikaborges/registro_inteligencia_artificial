import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { AreasService } from '../areas/areas.service.js';
import { FerramentasService } from '../ferramentas/ferramentas.service.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateCasoDeUsoDto } from './dto/create-caso-de-uso.dto.js';
import type { StatusCasoDeUso } from './dto/listar-casos-de-uso.dto.js';
import type { RevisarCasoDeUsoDto } from './dto/revisar-caso-de-uso.dto.js';
import type { UpdateCasoDeUsoDto } from './dto/update-caso-de-uso.dto.js';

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

const camposDetalheCasoDeUso = {
  ...camposCasoDeUso,
  areas: { select: { id: true, nome: true, descricao: true } },
  ferramentas: { select: { id: true, nome: true, fornecedor: true, descricao: true } },
  revisoes_casos_de_uso: { orderBy: [{ data_status: 'asc' }, { id: 'asc' }] },
} satisfies Prisma.casos_de_usoSelect;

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

  async buscar(id: number) {
    const caso = await this.prisma.casos_de_uso.findUnique({
      where: { id },
      select: camposDetalheCasoDeUso,
    });
    if (caso === null) {
      throw new NotFoundException('Caso de uso não encontrado');
    }
    return caso;
  }

  async submeter(id: number) {
    const caso = await this.buscar(id);
    if (caso.status !== 'RASCUNHO') {
      throw new ConflictException('Somente casos em rascunho podem ser submetidos');
    }

    return this.prisma.casos_de_uso.update({
      where: { id },
      data: { status: 'EM_ANALISE' },
      select: camposDetalheCasoDeUso,
    });
  }

  async aprovar(id: number, dados: RevisarCasoDeUsoDto) {
    const caso = await this.buscar(id);
    if (caso.status !== 'EM_ANALISE') {
      throw new ConflictException('Somente casos em análise podem ser aprovados');
    }

    return this.prisma.casos_de_uso.update({
      where: { id },
      data: {
        status: 'APROVADO',
        revisoes_casos_de_uso: {
          create: {
            status: 'APROVADO',
            nome_revisor: dados.nome_revisor,
            comentario: dados.comentario,
          },
        },
      },
      select: camposDetalheCasoDeUso,
    });
  }

  async rejeitar(id: number, dados: RevisarCasoDeUsoDto) {
    const caso = await this.buscar(id);
    if (caso.status !== 'EM_ANALISE') {
      throw new ConflictException('Somente casos em análise podem ser rejeitados');
    }

    return this.prisma.casos_de_uso.update({
      where: { id },
      data: {
        status: 'REJEITADO',
        revisoes_casos_de_uso: {
          create: {
            status: 'REJEITADO',
            nome_revisor: dados.nome_revisor,
            comentario: dados.comentario,
          },
        },
      },
      select: camposDetalheCasoDeUso,
    });
  }

  async editar(id: number, dados: UpdateCasoDeUsoDto) {
    if (Object.values(dados).every((valor) => valor === undefined)) {
      throw new BadRequestException('Envie pelo menos um campo para atualizar');
    }

    const caso = await this.buscar(id);
    if (caso.status !== 'RASCUNHO' && caso.status !== 'REJEITADO') {
      throw new ConflictException('Somente casos em rascunho ou rejeitados podem ser editados');
    }

    if (dados.area_id !== undefined) {
      await this.areasService.buscar(dados.area_id);
    }
    if (dados.ferramenta_id !== undefined) {
      await this.ferramentasService.buscar(dados.ferramenta_id);
    }

    return this.prisma.casos_de_uso.update({
      where: { id },
      data: { ...dados, status: 'RASCUNHO' },
      select: camposDetalheCasoDeUso,
    });
  }
}
