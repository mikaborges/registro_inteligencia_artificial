import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateFerramentaDto } from './dto/create-ferramenta.dto.js';
import { Prisma } from '../generated/prisma/client.js';
import { UpdateFerramentaDto } from './dto/update-ferramento.dto.js';


const camposFerramenta = {
    id: true,
    nome: true,
    fornecedor: true,
    descricao: true,
} as const;

@Injectable()
export class FerramentasService {
    constructor(private readonly prisma: PrismaService) {
    }

    listar() {
        return this.prisma.ferramentas.findMany({
            select: camposFerramenta,
            orderBy: [{ nome: 'asc' }, { id: 'asc' }],
        });
    }

    criar(dados: CreateFerramentaDto) {
        return this.prisma.ferramentas.create({
            data: {
                nome: dados.nome,
                fornecedor: dados.fornecedor ?? null,
                descricao: dados.descricao ?? null,
            },
            select: camposFerramenta,
        });

    }

    async buscar(id: number) {
        const ferramenta = await this.prisma.ferramentas.findUnique({
            where: { id },
            select: camposFerramenta,
        });

        if (ferramenta === null) {
            throw new NotFoundException('Ferramenta não encontrada');
        }

        return ferramenta;
    }

    async editar(id: number, dadosRequest: UpdateFerramentaDto) {
        const dadosParaAtualizar: UpdateFerramentaDto = {};

        if (dadosRequest.nome !== undefined) {
            dadosParaAtualizar.nome = dadosRequest.nome;
        }
        if (dadosRequest.fornecedor !== undefined) {
            dadosParaAtualizar.fornecedor = dadosRequest.fornecedor;
        }
        if (dadosRequest.descricao !== undefined) {
            dadosParaAtualizar.descricao = dadosRequest.descricao;
        }

        if (Object.keys(dadosParaAtualizar).length === 0) {
            throw new BadRequestException("envie pelo menos um campo para atualizar");
        }

        return await this.prisma.ferramentas.update({
            where: { id },
            data: dadosParaAtualizar,
            select: camposFerramenta
        });

    }


}