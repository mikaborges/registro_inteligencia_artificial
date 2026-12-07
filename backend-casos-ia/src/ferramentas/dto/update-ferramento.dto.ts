import { IsOptional, IsString, Matches, MaxLength, ValidateIf } from 'class-validator';

export class UpdateFerramentaDto {
    @ValidateIf((_, valor) => valor !== undefined)
    @IsString()
    @Matches(/\S/u)
    @MaxLength(150)
    nome?: string;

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