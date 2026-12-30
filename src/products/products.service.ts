import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { QueryProductDto } from './dto/query-product.dto';
import { Product } from './entities/product.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async findAll(query?: QueryProductDto): Promise<Product[]> {
    const search = query?.search?.trim();

    // Si no hay texto de búsqueda, devuelve todos ordenados por nombre
    if (!search) {
      return this.productRepository.find({
        order: { name: 'ASC' },
      });
    }

    // En TypeORM, un arreglo en "where" funciona como un OR
    return this.productRepository.find({
      where: [
        { name: ILike(`%${search}%`) },
        { brand: ILike(`%${search}%`) },
        { barcode: ILike(`%${search}%`) },
      ],
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.productRepository.findOneBy({ id });
    if (!product) {
      throw new NotFoundException(`Producto con id ${id} no encontrado`);
    }
    return product;
  }
}
