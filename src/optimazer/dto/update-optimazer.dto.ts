import { PartialType } from '@nestjs/mapped-types';
import { CreateOptimazerDto } from './create-optimazer.dto';

export class UpdateOptimazerDto extends PartialType(CreateOptimazerDto) {}
