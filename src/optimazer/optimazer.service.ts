import { Injectable } from '@nestjs/common';
import { CreateOptimazerDto } from './dto/create-optimazer.dto';
import { Product } from '../products/entities/product.entity';
import { ProductsService } from '../products/products.service';

@Injectable()
export class OptimizerService {
  constructor(private readonly productsService: ProductsService) {}

  /**
   * ALGORITMO 1: Scoring de sostenibilidad (0 - 100)
   * Total = Ambiental x 0.5 + Social x 0.3 + Económico x 0.2
   * - Ambiental: EcoScore (A=90 ... E=15, sin dato=50) + 5 por etiqueta verde
   * - Social: 75 si es local, 35 si no; +25 comercio justo, +10 etiqueta local
   * - Económico: 100 - precio / 100 (limitado entre 0 y 100)
   */
  calculateSustainabilityScore(product: Product) {
    // Eje Ambiental
    const ecoMap: Record<string, number> = {
      A: 90,
      B: 75,
      C: 55,
      D: 35,
      E: 15,
    };
    let environmental = product.ecoScore
      ? (ecoMap[product.ecoScore.toUpperCase()] ?? 50)
      : 50;

    if (product.labels?.includes('organico')) environmental += 5;
    if (product.labels?.includes('biodegradable')) environmental += 5;
    if (product.labels?.includes('reciclable')) environmental += 5;
    environmental = Math.min(100, environmental);

    // Eje Social
    let social = product.isLocal ? 75 : 35;
    if (product.labels?.includes('comercio-justo')) social += 25;
    if (product.labels?.includes('local')) social += 10;
    social = Math.min(100, social);

    // Eje Económico (productos más accesibles puntuan más alto)
    const economic = Math.max(
      0,
      Math.min(100, Math.round(100 - product.price / 100)),
    );

    // Puntaje ponderado final
    const total = Math.round(
      environmental * 0.5 + social * 0.3 + economic * 0.2,
    );

    return {
      total,
      breakdown: {
        environmental,
        social,
        economic,
      },
    };
  }

  /**
   * ALGORITMO 2: Mochila multi-objetivo (heurística greedy)
   * Utilidad = Total x w + Económico x (1 - w)
   * Ordena por ratio y agrega cada producto que quepa en el presupuesto.
   */
  async optimizeCart(dto: CreateOptimazerDto) {
    const { budget, sustainabilityWeight, categories } = dto;

    let products = await this.productsService.findAll();

    if (categories && categories.length > 0) {
      const normalized = categories.map((c) => c.toLowerCase());
      products = products.filter((p) =>
        normalized.includes(p.category.toLowerCase()),
      );
    }

    // Calcular el "valor" multi-objetivo y el ratio valor/precio para cada producto
    const evaluated = products.map((product) => {
      const score = this.calculateSustainabilityScore(product);
      const economicWeight = 1 - sustainabilityWeight;

      // Combinación multi-objetivo según el slider del usuario
      const utility =
        score.total * sustainabilityWeight +
        score.breakdown.economic * economicWeight;

      // Ratio utilidad/precio: el exponente (1 - w) define cuanto pesa el precio
      // w = 0: pesa completo. w = 1: solo importa la utilidad
      const ratio = utility / product.price ** (1 - sustainabilityWeight);

      return {
        ...product,
        sustainabilityScore: score.total,
        scoreBreakdown: score.breakdown,
        utility: Number(utility.toFixed(2)),
        ratio,
      };
    });

    evaluated.sort((a, b) => b.ratio - a.ratio);

    let remainingBudget = budget;
    let totalCost = 0;
    const selectedProducts: typeof evaluated = [];

    for (const item of evaluated) {
      if (item.price <= remainingBudget) {
        selectedProducts.push(item);
        totalCost += item.price;
        remainingBudget -= item.price;
      }
    }

    // Ahorro: suma de (precio promedio de la categoría - precio elegido)
    const savings = selectedProducts.reduce((acc, item) => {
      const sameCategory = products.filter((p) => p.category === item.category);
      const average =
        sameCategory.reduce((sum, p) => sum + p.price, 0) / sameCategory.length;
      return acc + (average - item.price);
    }, 0);

    // Impacto: productos locales y con EcoScore A o B
    const impact = {
      localProducts: selectedProducts.filter((p) => p.isLocal).length,
      ecoFriendlyProducts: selectedProducts.filter((p) =>
        ['A', 'B'].includes(p.ecoScore ?? ''),
      ).length,
    };

    const averageSustainabilityScore =
      selectedProducts.length > 0
        ? Number(
            (
              selectedProducts.reduce(
                (acc, item) => acc + item.sustainabilityScore,
                0,
              ) / selectedProducts.length
            ).toFixed(1),
          )
        : 0;

    return {
      budget,
      totalCost,
      remainingBudget,
      savings: Math.round(savings),
      impact,
      itemsCount: selectedProducts.length,
      averageSustainabilityScore,
      preferences: {
        sustainabilityWeight,
        economicWeight: Number((1 - sustainabilityWeight).toFixed(2)),
      },
      selectedProducts,
    };
  }
}
