import { Test } from '@nestjs/testing';
import { describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { AreasService } from './areas.service.js';

async function prepararServico() {
  const prisma = { create: vi.fn(), update: vi.fn() };
  const modulo = await Test.createTestingModule({
    providers: [
      AreasService,
      { provide: PrismaService, useValue: { areas: prisma } },
    ],
  }).compile();

  return { servico: modulo.get(AreasService), prisma, modulo };
}

describe('AreasService', () => {
  it('cria uma área só com nome e grava a descrição como null', async () => {
    const { servico, prisma, modulo } = await prepararServico();
    const area = { id: 3, nome: 'Suporte', descricao: null };
    prisma.create.mockResolvedValue(area);

    try {
      await expect(servico.criar({ nome: 'Suporte' })).resolves.toEqual(area);
      expect(prisma.create).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({ data: { nome: 'Suporte', descricao: null } }),
      );
    } finally {
      await modulo.close();
    }
  });

  it('edita somente o nome da área', async () => {
    const { servico, prisma, modulo } = await prepararServico();
    const area = {
      id: 3,
      nome: 'Atendimento',
      descricao: 'Descrição existente',
    };
    prisma.update.mockResolvedValue(area);

    try {
      await expect(servico.editar(3, { nome: 'Atendimento' })).resolves.toEqual(
        area,
      );
      expect(prisma.update).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          where: { id: 3 },
          data: { nome: 'Atendimento' },
        }),
      );
    } finally {
      await modulo.close();
    }
  });
});
