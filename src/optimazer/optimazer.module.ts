import { Module } from '@nestjs/common';
import { OptimazerController } from './optimazer.controller';
import { ProductsModule } from '../products/products.module';
import { OptimizerService } from './optimazer.service';

@Module({
  controllers: [OptimazerController],
  providers: [OptimizerService],
  imports: [ProductsModule],
})
export class OptimazerModule {}
