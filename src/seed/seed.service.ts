import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from '../products/entities/product.entity';
import { Repository } from 'typeorm';
import { initialData } from './data/data';

@Injectable()
export class SeedService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async runSeed() {
    await this.productRepository.clear();

    const products = this.productRepository.create(initialData.products);
    await this.productRepository.save(products);

    return {
      message: 'Los seeds fueron cargados exitosamente',
      totalProducts: products.length,
    };
  }
}
