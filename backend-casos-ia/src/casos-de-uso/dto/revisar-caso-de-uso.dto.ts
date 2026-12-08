import { IsString, Matches, MaxLength } from 'class-validator';

export class RevisarCasoDeUsoDto {
  @IsString()
  @Matches(/\S/u)
  @MaxLength(150)
  nome_revisor: string;

  @IsString()
  @Matches(/\S/u)
  comentario: string;
}
