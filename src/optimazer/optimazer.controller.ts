import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { CreateOptimazerDto } from './dto/create-optimazer.dto';
import { OptimizerService } from './optimazer.service';

@Controller('optimazer')
export class OptimazerController {
  constructor(private readonly optimazerService: OptimizerService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  optimize(@Body() optimizeCartDto: CreateOptimazerDto) {
    return this.optimazerService.optimizeCart(optimizeCartDto);
  }
}
