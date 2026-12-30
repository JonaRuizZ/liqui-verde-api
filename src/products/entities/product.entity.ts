import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

export enum ProductUnit {
  GRAM = 'g',
  MILLILITER = 'ml',
  UNIT = 'un',
}

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('text', { unique: true })
  barcode: string;

  @Column('text')
  name: string;

  @Column('text', { nullable: true })
  brand: string | null;

  @Index()
  @Column('text')
  category: string;

  @Column('int')
  price: number;

  @Column('int')
  quantity: number;

  @Column({ type: 'enum', enum: ProductUnit })
  unit: ProductUnit;

  @Column('char', { length: 1, nullable: true })
  ecoScore: string | null;

  @Column('text', { array: true, default: [] })
  labels: string[];

  @Column('boolean', { default: false })
  isLocal: boolean;
}
