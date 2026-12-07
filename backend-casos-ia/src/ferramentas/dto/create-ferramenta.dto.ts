import { IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class CreateFerramentaDto {
  @IsString()
  @Matches(/\S/u)
  @MaxLength(150)
  nome: string;

  @IsOptional()
  @IsString()
  @Matches(/\S/u)
  @MaxLength(150)
  fornecedor?: string | null;

  @IsOptional()
  @Matches(/\S/u)
  @IsString()
  descricao?: string | null;
}