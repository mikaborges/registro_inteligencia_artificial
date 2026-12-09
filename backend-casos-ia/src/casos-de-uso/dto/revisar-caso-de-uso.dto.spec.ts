import { validate } from 'class-validator';
import { expect, it } from 'vitest';
import { RevisarCasoDeUsoDto } from './revisar-caso-de-uso.dto.js';

it.each([
  ['rejeita nome do revisor em branco', 'nome_revisor', '   '],
  ['rejeita comentário ausente', 'comentario', undefined],
] as const)('RevisarCasoDeUsoDto %s', async (_nome, campo, valor) => {
  const entrada = Object.assign(
    new RevisarCasoDeUsoDto(),
    { nome_revisor: 'Ana', comentario: 'Análise concluída.' },
    { [campo]: valor },
  );

  const erros = await validate(entrada);

  expect(erros.map((erro) => erro.property)).toEqual([campo]);
});
