import { validate } from 'class-validator';
import { expect, it } from 'vitest';
import { CreateCasoDeUsoDto } from './create-caso-de-uso.dto.js';

const dadosValidos: CreateCasoDeUsoDto = {
  titulo: 'Resumir chamados',
  descricao: 'Agrupar solicitações de atendimento',
  area_id: 3,
  ferramenta_id: 7,
  tipo_informacao: 'INTERNA',
};

it.each([
  ['rejeita título em branco', 'titulo', '   '],
  ['rejeita finalidade em branco', 'descricao', '   '],
  ['rejeita área ausente', 'area_id', undefined],
  ['rejeita ferramenta ausente', 'ferramenta_id', undefined],
  ['rejeita tipo de informação desconhecido', 'tipo_informacao', 'OUTRA'],
] as const)('CreateCasoDeUsoDto %s', async (_nome, campo, valor) => {
  const entrada = Object.assign(new CreateCasoDeUsoDto(), dadosValidos, {
    [campo]: valor,
  });

  const erros = await validate(entrada);

  expect(erros.map((erro) => erro.property)).toEqual([campo]);
});
