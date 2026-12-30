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

  @IsNumber()
  @Min(0)
  @Max(1)
  sustainabilityWeight!: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  categories?: string[];
}
