import { IsIn, IsOptional } from 'class-validator';

const statusCasosDeUso = ['RASCUNHO', 'EM_ANALISE', 'APROVADO', 'REJEITADO'] as const;
export type StatusCasoDeUso = (typeof statusCasosDeUso)[number];

export class ListarCasosDeUsoDto {
  @IsOptional()
  @IsIn(statusCasosDeUso)
  status?: StatusCasoDeUso;
}
