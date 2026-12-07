import { IsOptional, IsString, Matches, MaxLength, ValidateIf } from 'class-validator';

export class UpdateAreaDto {
  @ValidateIf((_, valor) => valor !== undefined)
  @IsString()
  @Matches(/\S/u)
  @MaxLength(150)
  nome?: string;

  @IsOptional()
  @IsString()
  @Matches(/\S/u)
  descricao?: string | null;
}
