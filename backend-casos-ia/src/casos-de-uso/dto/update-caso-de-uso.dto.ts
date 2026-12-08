import { IsIn, IsInt, IsString, Matches, Max, MaxLength, Min, ValidateIf } from 'class-validator';
import { tiposInformacao } from './create-caso-de-uso.dto.js';

export class UpdateCasoDeUsoDto {
  @ValidateIf((_, valor) => valor !== undefined)
  @IsString()
  @Matches(/\S/u)
  @MaxLength(200)
  titulo?: string;

  @ValidateIf((_, valor) => valor !== undefined)
  @IsString()
  @Matches(/\S/u)
  descricao?: string;

  @ValidateIf((_, valor) => valor !== undefined)
  @IsInt()
  @Min(1)
  @Max(2147483647)
  area_id?: number;

  @ValidateIf((_, valor) => valor !== undefined)
  @IsInt()
  @Min(1)
  @Max(2147483647)
  ferramenta_id?: number;

  @ValidateIf((_, valor) => valor !== undefined)
  @IsIn(tiposInformacao)
  tipo_informacao?: (typeof tiposInformacao)[number];
}
