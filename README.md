# LiquiVerde — Backend API

API REST del desafío técnico **LiquiVerde (Grupo Lagos)**. Permite buscar productos, calcular su puntaje de sostenibilidad y generar una lista de compras según presupuesto y preferencias.

## Stack

NestJS, TypeScript, TypeORM, PostgreSQL (Docker Compose), `class-validator` y `pnpm`.

## Requisitos

- Node.js 22.12 o superior
- pnpm
- Docker y Docker Compose

## Ejecución local

```bash
git clone https://github.com/JonaRuizZ/liqui-verde-api.git
cd liqui-verde-api
pnpm install
cp .env.template .env      # PowerShell: Copy-Item .env.template .env
docker compose up -d
pnpm start:dev
```

La API queda en `http://localhost:3000/api`.

Para cargar el dataset, desde postman:

```bash
GET http://localhost:3000/api/seed
```
**Borra los productos existentes** y carga 21 de ejemplo.

### Variables de entorno

| Variable                        | Descripción           |
| ------------------------------- | --------------------- |
| `DB_HOST`, `DB_PORT`, `DB_NAME` | Conexión a PostgreSQL |
| `DB_USERNAME`, `DB_PASSWORD`    | Credenciales          |
| `PORT`                          | Puerto de la API      |

No se requieren API keys externas.

## Endpoints

| Método | Ruta                         | Descripción                                        |
| ------ | ---------------------------- | -------------------------------------------------- |
| GET    | `/api/seed`                  | Carga el dataset de ejemplo                        |
| GET    | `/api/products?search=colun` | Lista o busca por nombre, marca o código de barras |
| GET    | `/api/products/:id`          | Obtiene un producto por UUID                       |
| POST   | `/api/optimazer`             | Genera la lista optimizada                         |

```json
{
  "budget": 5000,
  "sustainabilityWeight": 0.7,
  "categories": ["despensa"]
}
```

`categories` es opcional: si no se envía, se usan todas.

## Algoritmos

### 1. Scoring de sostenibilidad (0 a 100)

`Total = Ambiental × 0.5 + Social × 0.3 + Económico × 0.2`

- **Ambiental:** según EcoScore (A=90, B=75, C=55, D=35, E=15, sin dato=50), más 5 por cada etiqueta `organico`, `biodegradable` o `reciclable`. Máximo 100.
- **Social:** 75 si es local, 35 si no. Suma 25 por `comercio-justo` y 10 por la etiqueta `local`. Máximo 100.
- **Económico:** `100 - precio / 100`, limitado entre 0 y 100.

### 2. Mochila multi-objetivo (heurística greedy)

Siendo `w` el peso de sostenibilidad (0 a 1):

1. `Utilidad = Total × w + Económico × (1 - w)`
2. `Ratio = Utilidad / Precio^(1 - w)`
3. Se ordenan los productos por ratio, de mayor a menor.
4. Se agrega cada producto que todavía quepa en el presupuesto (una unidad de cada uno).

Con `w = 0` el precio pesa por completo; con `w = 1` solo importa la sostenibilidad.

### 3. Ahorro e impacto

- **Ahorro:** suma de `precio promedio de la categoría - precio del producto` para cada elegido. Puede incluir valores negativos.
- **Impacto:** cantidad de productos locales y con EcoScore A o B.

## Limitaciones conocidas

- El score económico y el ahorro no consideran el formato (250 g vs. 1 kg), y el ahorro compara productos distintos de una misma categoría.
- El dataset es de ejemplo: los códigos de barras son ficticios y los precios, referenciales.
- La lista considera una unidad por producto. Una mejora es que el usuario indique cantidades (ej: 5 leches, 2 lentejas) y que el optimizador elija la mejor alternativa para cada una.

## Uso de IA

- **Gemini:** apoyo en las fórmulas de scoring y mochila, la búsqueda de productos y la documentación.
- **Claude:** correcciones de configuración, ajuste del ratio del optimizador, cálculo de ahorro e impacto y redacción de este README.
