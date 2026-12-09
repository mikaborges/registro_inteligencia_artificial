import { Test } from '@nestjs/testing';
import { describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { FerramentasService } from './ferramentas.service.js';

async function prepararServico() {
  const prisma = { create: vi.fn(), update: vi.fn() };
  const modulo = await Test.createTestingModule({
    providers: [
      FerramentasService,
      { provide: PrismaService, useValue: { ferramentas: prisma } },
    ],
  }).compile();

  return { servico: modulo.get(FerramentasService), prisma, modulo };
}

describe('FerramentasService', () => {
  it('cria uma ferramenta só com nome e grava os opcionais como null', async () => {
    const { servico, prisma, modulo } = await prepararServico();
    const ferramenta = {
      id: 7,
      nome: 'Assistente',
      descricao: null,
      fornecedor: null,
    };
    prisma.create.mockResolvedValue(ferramenta);

    try {
      await expect(servico.criar({ nome: 'Assistente' })).resolves.toEqual(
        ferramenta,
      );
      expect(prisma.create).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          data: { nome: 'Assistente', descricao: null, fornecedor: null },
        }),
      );
    } finally {
      await modulo.close();
    }
  });

  it('edita somente o fornecedor da ferramenta', async () => {
    const { servico, prisma, modulo } = await prepararServico();
    const ferramenta = {
      id: 7,
      nome: 'Assistente',
      descricao: 'Descrição existente',
      fornecedor: 'Novo fornecedor',
    };
    prisma.update.mockResolvedValue(ferramenta);

    try {
      await expect(
        servico.editar(7, { fornecedor: 'Novo fornecedor' }),
      ).resolves.toEqual(ferramenta);
      expect(prisma.update).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          where: { id: 7 },
          data: { fornecedor: 'Novo fornecedor' },
        }),
      );
    } finally {
      await modulo.close();
    }
  });
});
