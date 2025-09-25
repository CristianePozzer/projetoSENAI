export function formatMoney(amount: string | number): string {
  const value = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
}

export function calculateMaterialCost(
  materialBasePrice: string,
  supplierMultiplier: string,
  quantity: number
): number {
  return parseFloat(materialBasePrice) * parseFloat(supplierMultiplier) * quantity;
}

export function calculateProductionCost(
  materialRequirements: Record<string, number>,
  materials: any[],
  supplier: any,
  quantity: number,
  laborCostPerUnit: string
): number {
  let materialCost = 0;
  
  Object.entries(materialRequirements).forEach(([materialId, required]) => {
    const material = materials.find(m => m.id === materialId);
    if (material) {
      materialCost += calculateMaterialCost(
        material.basePrice,
        supplier.priceMultiplier,
        required * quantity
      );
    }
  });

  const laborCost = parseFloat(laborCostPerUnit) * quantity;
  return materialCost + laborCost;
}

export function getCompanyHealthColor(health: string): string {
  switch (health) {
    case "Próspera": return "text-success";
    case "Saudável": return "text-success";
    case "Instável": return "text-warning";
    case "Crítica": return "text-destructive";
    case "Falência": return "text-destructive";
    default: return "text-muted-foreground";
  }
}

export function canProduceProduct(
  productRequirements: Record<string, number>,
  inventory: Record<string, number>,
  quantity: number
): boolean {
  return Object.entries(productRequirements).every(([materialId, required]) => {
    const available = inventory[materialId] || 0;
    return available >= required * quantity;
  });
}

export function getMaxProducibleQuantity(
  productRequirements: Record<string, number>,
  inventory: Record<string, number>
): number {
  let maxQuantity = Infinity;
  
  Object.entries(productRequirements).forEach(([materialId, required]) => {
    const available = inventory[materialId] || 0;
    const possible = Math.floor(available / required);
    maxQuantity = Math.min(maxQuantity, possible);
  });

  return maxQuantity === Infinity ? 0 : maxQuantity;
}

export function generateMarketPrice(basePrice: string, variance: number = 0.1): number {
  const base = parseFloat(basePrice);
  const varianceAmount = base * variance;
  return base + (Math.random() - 0.5) * 2 * varianceAmount;
}

export function calculateROI(investment: number, revenue: number): number {
  if (investment === 0) return 0;
  return ((revenue - investment) / investment) * 100;
}

export function isGameWon(totalProfit: string, round: number): boolean {
  return parseFloat(totalProfit) > 100000 || round >= 10;
}

export function isGameLost(money: string): boolean {
  return parseFloat(money) < 1000;
}
