import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AreasService } from '../areas/areas.service.js';
import { FerramentasService } from '../ferramentas/ferramentas.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CasosDeUsoService } from './casos-de-uso.service.js';
import type { CreateCasoDeUsoDto } from './dto/create-caso-de-uso.dto.js';
import type { StatusCasoDeUso } from './dto/listar-casos-de-uso.dto.js';

const entrada: CreateCasoDeUsoDto = {
  titulo: 'Resumir chamados',
  descricao: 'Agrupar solicitações de atendimento',
  area_id: 3,
  ferramenta_id: 7,
  tipo_informacao: 'INTERNA',
};
const idCaso = 21;
const edicao = { titulo: 'Resumir chamados de suporte' };
const decisao = { nome_revisor: 'Ana', comentario: 'Análise concluída.' };
const revisaoAnterior = {
  id: 4,
  caso_de_uso_id: idCaso,
  status: 'REJEITADO',
  data_status: new Date('2026-11-30T15:00:00Z'),
  nome_revisor: 'Beatriz',
  comentario: 'Detalhar a finalidade.',
};

function casoEm(status: StatusCasoDeUso) {
  return {
    ...entrada,
    id: idCaso,
    status,
    areas: { id: 3, nome: 'Suporte', descricao: null },
    ferramentas: {
      id: 7,
      nome: 'Assistente',
      descricao: null,
      fornecedor: null,
    },
    revisoes_casos_de_uso: [revisaoAnterior],
  };
}

describe('CasosDeUsoService', () => {
  let modulo: TestingModule;
  let servico: CasosDeUsoService;
  let prisma: ReturnType<typeof criarPrismaSimulado>;
  let buscarArea: ReturnType<typeof vi.fn>;
  let buscarFerramenta: ReturnType<typeof vi.fn>;

  function criarPrismaSimulado() {
    return {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    };
  }

  beforeEach(async () => {
    prisma = criarPrismaSimulado();
    buscarArea = vi.fn().mockResolvedValue({ id: 3, nome: 'Suporte' });
    buscarFerramenta = vi.fn().mockResolvedValue({ id: 7, nome: 'Assistente' });

    modulo = await Test.createTestingModule({
      providers: [
        CasosDeUsoService,
        { provide: PrismaService, useValue: { casos_de_uso: prisma } },
        { provide: AreasService, useValue: { buscar: buscarArea } },
        { provide: FerramentasService, useValue: { buscar: buscarFerramenta } },
      ],
    }).compile();
    servico = modulo.get(CasosDeUsoService);
  });

  afterEach(async () => {
    await modulo?.close();
  });

  describe('criar', () => {
    it('cria um rascunho com área e ferramenta existentes', async () => {
      const salvo = { ...entrada, id: idCaso, status: 'RASCUNHO' };
      prisma.create.mockResolvedValue(salvo);

      await expect(servico.criar(entrada)).resolves.toEqual(salvo);
      expect(buscarArea).toHaveBeenCalledWith(entrada.area_id);
      expect(buscarFerramenta).toHaveBeenCalledWith(entrada.ferramenta_id);
      expect(prisma.create).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({ data: { ...entrada, status: 'RASCUNHO' } }),
      );
    });

    it('recusa criar um caso com área inexistente', async () => {
      buscarArea.mockRejectedValue(
        new NotFoundException('Área não encontrada'),
      );

      await expect(servico.criar(entrada)).rejects.toThrow(NotFoundException);
      expect(buscarArea).toHaveBeenCalledWith(entrada.area_id);
      expect(buscarFerramenta).not.toHaveBeenCalled();
      expect(prisma.create).not.toHaveBeenCalled();
    });

    it('recusa criar um caso com ferramenta inexistente', async () => {
      buscarFerramenta.mockRejectedValue(
        new NotFoundException('Ferramenta não encontrada'),
      );

      await expect(servico.criar(entrada)).rejects.toThrow(NotFoundException);
      expect(buscarFerramenta).toHaveBeenCalledWith(entrada.ferramenta_id);
      expect(prisma.create).not.toHaveBeenCalled();
    });
  });

  describe('editar', () => {
    it('edita um RASCUNHO e mantém o status', async () => {
      prisma.findUnique.mockResolvedValue(casoEm('RASCUNHO'));
      const salvo = { ...casoEm('RASCUNHO'), ...edicao };
      prisma.update.mockResolvedValue(salvo);

      await expect(servico.editar(idCaso, edicao)).resolves.toEqual(salvo);
      expect(prisma.update).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          where: { id: idCaso },
          data: { ...edicao, status: 'RASCUNHO' },
        }),
      );
    });

    it('edita um REJEITADO, volta a RASCUNHO e preserva o histórico', async () => {
      const rejeitado = casoEm('REJEITADO');
      prisma.findUnique.mockResolvedValue(rejeitado);
      const salvo = { ...rejeitado, ...edicao, status: 'RASCUNHO' };
      prisma.update.mockResolvedValue(salvo);

      await expect(servico.editar(idCaso, edicao)).resolves.toEqual(salvo);
      expect(prisma.update).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          where: { id: idCaso },
          data: { ...edicao, status: 'RASCUNHO' },
        }),
      );
    });

    it.each(['EM_ANALISE', 'APROVADO'] as const)(
      'bloqueia editar em %s',
      async (status) => {
        prisma.findUnique.mockResolvedValue(casoEm(status));

        await expect(servico.editar(idCaso, edicao)).rejects.toThrow(
          ConflictException,
        );
        expect(prisma.update).not.toHaveBeenCalled();
      },
    );

    it('recusa trocar a área do caso por uma inexistente', async () => {
      prisma.findUnique.mockResolvedValue(casoEm('RASCUNHO'));
      buscarArea.mockRejectedValue(
        new NotFoundException('Área não encontrada'),
      );

      await expect(
        servico.editar(idCaso, { ...edicao, area_id: 99 }),
      ).rejects.toThrow(NotFoundException);
      expect(buscarArea).toHaveBeenCalledWith(99);
      expect(prisma.update).not.toHaveBeenCalled();
    });

    it('recusa trocar a ferramenta do caso por uma inexistente', async () => {
      prisma.findUnique.mockResolvedValue(casoEm('RASCUNHO'));
      buscarFerramenta.mockRejectedValue(
        new NotFoundException('Ferramenta não encontrada'),
      );

      await expect(
        servico.editar(idCaso, { ...edicao, ferramenta_id: 99 }),
      ).rejects.toThrow(NotFoundException);
      expect(buscarFerramenta).toHaveBeenCalledWith(99);
      expect(prisma.update).not.toHaveBeenCalled();
    });
  });

  describe('submeter', () => {
    it('submete um RASCUNHO para EM_ANALISE sem incluir revisão', async () => {
      const rascunho = casoEm('RASCUNHO');
      prisma.findUnique.mockResolvedValue(rascunho);
      const salvo = { ...rascunho, status: 'EM_ANALISE' };
      prisma.update.mockResolvedValue(salvo);

      await expect(servico.submeter(idCaso)).resolves.toEqual(salvo);
      expect(prisma.update).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          where: { id: idCaso },
          data: { status: 'EM_ANALISE' },
        }),
      );
    });

    it.each(['EM_ANALISE', 'APROVADO', 'REJEITADO'] as const)(
      'bloqueia submeter em %s',
      async (status) => {
        prisma.findUnique.mockResolvedValue(casoEm(status));

        await expect(servico.submeter(idCaso)).rejects.toThrow(
          ConflictException,
        );
        expect(prisma.update).not.toHaveBeenCalled();
      },
    );
  });

  describe('aprovar', () => {
    it('aprova um caso EM_ANALISE e inclui a revisão', async () => {
      prisma.findUnique.mockResolvedValue(casoEm('EM_ANALISE'));
      const novaRevisao = { ...decisao, status: 'APROVADO' };
      const salvo = {
        ...casoEm('APROVADO'),
        revisoes_casos_de_uso: [
          revisaoAnterior,
          { ...revisaoAnterior, ...novaRevisao, id: 5 },
        ],
      };
      prisma.update.mockResolvedValue(salvo);

      await expect(servico.aprovar(idCaso, decisao)).resolves.toEqual(salvo);
      expect(prisma.update).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          where: { id: idCaso },
          data: {
            status: 'APROVADO',
            revisoes_casos_de_uso: { create: novaRevisao },
          },
        }),
      );
    });

    it.each(['RASCUNHO', 'APROVADO', 'REJEITADO'] as const)(
      'bloqueia aprovar em %s',
      async (status) => {
        prisma.findUnique.mockResolvedValue(casoEm(status));

        await expect(servico.aprovar(idCaso, decisao)).rejects.toThrow(
          ConflictException,
        );
        expect(prisma.update).not.toHaveBeenCalled();
      },
    );
  });

  describe('rejeitar', () => {
    it('rejeita um caso EM_ANALISE e inclui a revisão', async () => {
      prisma.findUnique.mockResolvedValue(casoEm('EM_ANALISE'));
      const novaRevisao = { ...decisao, status: 'REJEITADO' };
      const salvo = {
        ...casoEm('REJEITADO'),
        revisoes_casos_de_uso: [
          revisaoAnterior,
          { ...revisaoAnterior, ...novaRevisao, id: 5 },
        ],
      };
      prisma.update.mockResolvedValue(salvo);

      await expect(servico.rejeitar(idCaso, decisao)).resolves.toEqual(salvo);
      expect(prisma.update).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          where: { id: idCaso },
          data: {
            status: 'REJEITADO',
            revisoes_casos_de_uso: { create: novaRevisao },
          },
        }),
      );
    });

    it.each(['RASCUNHO', 'APROVADO', 'REJEITADO'] as const)(
      'bloqueia rejeitar em %s',
      async (status) => {
        prisma.findUnique.mockResolvedValue(casoEm(status));

        await expect(servico.rejeitar(idCaso, decisao)).rejects.toThrow(
          ConflictException,
        );
        expect(prisma.update).not.toHaveBeenCalled();
      },
    );
  });

  describe('listar', () => {
    it('lista os casos sem restrição quando o filtro é omitido', async () => {
      const casos = [casoEm('RASCUNHO'), { ...casoEm('APROVADO'), id: 22 }];
      prisma.findMany.mockResolvedValue(casos);

      await expect(servico.listar()).resolves.toEqual(casos);
      expect(prisma.findMany).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({ where: {} }),
      );
    });

    it('lista os casos com o status solicitado', async () => {
      const casos = [casoEm('APROVADO')];
      prisma.findMany.mockResolvedValue(casos);

      await expect(servico.listar('APROVADO')).resolves.toEqual(casos);
      expect(prisma.findMany).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({ where: { status: 'APROVADO' } }),
      );
    });
  });
});
