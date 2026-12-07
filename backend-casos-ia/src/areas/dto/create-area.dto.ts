import { IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class CreateAreaDto {
  @IsString()
  @Matches(/\S/u)
  @MaxLength(150)
  nome: string;

  @IsOptional()
  @IsString()
  @Matches(/\S/u)
  descricao?: string | null;
}
