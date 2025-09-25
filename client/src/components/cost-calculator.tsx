import { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { GameState } from "@shared/schema";

interface CostCalculatorProps {
  gameData: any;
  gameState: GameState;
}

export function CostCalculator({ gameData, gameState }: CostCalculatorProps) {
  const [quantity, setQuantity] = useState<number>(0);
  const [selectedProduct, setSelectedProduct] = useState<string>("");
  const [selectedTransport, setSelectedTransport] = useState<string>("");
  const [costs, setCosts] = useState({
    materialCost: 0,
    laborCost: 0,
    transportCost: 0,
    totalCost: 0,
  });

  useEffect(() => {
    if (quantity > 0 && selectedProduct && selectedTransport) {
      calculateCosts();
    } else {
      setCosts({ materialCost: 0, laborCost: 0, transportCost: 0, totalCost: 0 });
    }
  }, [quantity, selectedProduct, selectedTransport]);

  const calculateCosts = () => {
    const product = gameData.products.find((p: any) => p.id === selectedProduct);
    const transport = gameData.transportOptions.find((t: any) => t.id === selectedTransport);
    
    if (!product || !transport) return;

    // Calculate material costs
    const materialRequirements = product.materialRequirements as Record<string, number>;
    let materialCost = 0;
    
    for (const [materialId, required] of Object.entries(materialRequirements)) {
      const material = gameData.materials.find((m: any) => m.id === materialId);
      if (material) {
        // Use average supplier price for calculation
        const avgPrice = parseFloat(material.basePrice) * 1.0; // Using medium supplier pricing
        materialCost += avgPrice * required * quantity;
      }
    }

    const laborCost = parseFloat(product.laborCost) * quantity;
    const transportCost = parseFloat(transport.cost);
    const totalCost = materialCost + laborCost + transportCost;

    setCosts({
      materialCost,
      laborCost,
      transportCost,
      totalCost,
    });
  };

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(amount);
  };

  return (
    <div className="bg-card rounded-lg shadow-sm border border-border p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">
        <i className="fas fa-calculator text-primary mr-2"></i>
        Calculadora de Custos
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-3">
          <Label htmlFor="quantity">Quantidade a Produzir</Label>
          <Input
            id="quantity"
            type="number"
            placeholder="Ex: 100"
            value={quantity || ""}
            onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
            data-testid="input-quantity"
          />
        </div>
        <div className="space-y-3">
          <Label htmlFor="product">Tipo de Produto</Label>
          <Select value={selectedProduct} onValueChange={setSelectedProduct}>
            <SelectTrigger id="product" data-testid="select-product">
              <SelectValue placeholder="Selecione o produto" />
            </SelectTrigger>
            <SelectContent>
              {gameData.products.map((product: any) => (
                <SelectItem key={product.id} value={product.id}>
                  {product.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-3">
          <Label htmlFor="transport">Tipo de Transporte</Label>
          <Select value={selectedTransport} onValueChange={setSelectedTransport}>
            <SelectTrigger id="transport" data-testid="select-transport">
              <SelectValue placeholder="Selecione o transporte" />
            </SelectTrigger>
            <SelectContent>
              {gameData.transportOptions.map((option: any) => (
                <SelectItem key={option.id} value={option.id}>
                  {option.name} ({formatMoney(parseFloat(option.cost))})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div className="mt-6 p-4 bg-muted rounded-lg">
        <h4 className="font-semibold text-foreground mb-3">Resumo de Custos</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">Matéria-Prima:</span>
            <p className="font-semibold" data-testid="cost-materials">{formatMoney(costs.materialCost)}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Mão de Obra:</span>
            <p className="font-semibold" data-testid="cost-labor">{formatMoney(costs.laborCost)}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Transporte:</span>
            <p className="font-semibold" data-testid="cost-transport">{formatMoney(costs.transportCost)}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Total:</span>
            <p className="font-semibold text-primary" data-testid="cost-total">{formatMoney(costs.totalCost)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
