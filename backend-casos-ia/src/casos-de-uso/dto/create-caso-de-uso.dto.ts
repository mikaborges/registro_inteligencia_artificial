import { IsIn, IsInt, IsString, Matches, Max, MaxLength, Min } from 'class-validator';

export const tiposInformacao = ['PUBLICA', 'INTERNA', 'PESSOAL', 'CONFIDENCIAL'] as const;

export class CreateCasoDeUsoDto {
  @IsString()
  @Matches(/\S/u)
  @MaxLength(200)
  titulo: string;

  @IsString()
  @Matches(/\S/u)
  descricao: string;

  @IsInt()
  @Min(1)
  @Max(2147483647)
  area_id: number;

  @IsInt()
  @Min(1)
  @Max(2147483647)
  ferramenta_id: number;

  @IsIn(tiposInformacao)
  tipo_informacao: (typeof tiposInformacao)[number];
}
