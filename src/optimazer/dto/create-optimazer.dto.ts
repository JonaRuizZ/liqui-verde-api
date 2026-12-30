import {
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateOptimazerDto {
  @IsNumber()
  @Min(1)
  budget!: number;

  // 0 = 100% Ahorro (precio bajo), 1 = 100% Sostenibilidad
  @IsNumber()
  @Min(0)
  @Max(1)
  sustainabilityWeight!: number;

  // Opcional: si no se envía o va vacío, se usan todas las categorías
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  categories?: string[];
}
