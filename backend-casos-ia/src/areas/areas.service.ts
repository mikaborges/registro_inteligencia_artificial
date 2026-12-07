import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateAreaDto } from './dto/create-area.dto.js';
import type { UpdateAreaDto } from './dto/update-area.dto.js';

const camposArea = {
  id: true,
  nome: true,
  descricao: true,
} as const;

@Injectable()
export class AreasService {
  constructor(private readonly prisma: PrismaService) {}

  listar() {
    return this.prisma.areas.findMany({
      select: camposArea,
      orderBy: [{ nome: 'asc' }, { id: 'asc' }],
    });
  }

  criar(dados: CreateAreaDto) {
    return this.prisma.areas.create({
      data: { nome: dados.nome, descricao: dados.descricao ?? null },
      select: camposArea,
    });
  }

  async buscar(id: number) {
    const area = await this.prisma.areas.findUnique({
      where: { id },
      select: camposArea,
    });

    if (area === null) {
      throw new NotFoundException('Área não encontrada');
    }

    return area;
  }

  async editar(id: number, dados: UpdateAreaDto) {
    const dadosParaAtualizar: UpdateAreaDto = {};

    if (dados.nome !== undefined) {
      dadosParaAtualizar.nome = dados.nome;
    }
    if (dados.descricao !== undefined) {
      dadosParaAtualizar.descricao = dados.descricao;
    }

    if (Object.keys(dadosParaAtualizar).length === 0) {
      throw new BadRequestException('Envie pelo menos um campo para atualizar');
    }

    return await this.prisma.areas.update({
      where: { id },
      data: dadosParaAtualizar,
      select: camposArea,
    });
  }
}
