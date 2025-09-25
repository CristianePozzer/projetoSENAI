import type { Product } from "@shared/schema";

interface MarketInfoProps {
  products: Product[];
}

export function MarketInfo({ products }: MarketInfoProps) {
  const formatPrice = (price: string) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(parseFloat(price));
  };

  // Add some market variance to make prices more realistic
  const getMarketPrice = (basePrice: string) => {
    const base = parseFloat(basePrice);
    const variance = 0.9 + Math.random() * 0.2; // 90% to 110% of base price
    return (base * variance).toFixed(2);
  };

  return (
    <div className="bg-card rounded-lg shadow-sm border border-border p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">
        <i className="fas fa-chart-line text-success mr-2"></i>
        Preços de Mercado
      </h3>
      <div className="space-y-3">
        {products.map((product) => (
          <div key={product.id} className="flex justify-between items-center" data-testid={`market-price-${product.id}`}>
            <span className="text-sm text-muted-foreground">{product.name}:</span>
            <span className="text-sm font-medium text-success">
              {formatPrice(getMarketPrice(product.baseSellingPrice))}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-4 p-3 bg-success/10 rounded-lg">
        <p className="text-xs text-success">
          <i className="fas fa-info-circle mr-1"></i>
          Preços podem variar conforme demanda
        </p>
      </div>
    </div>
  );
}
