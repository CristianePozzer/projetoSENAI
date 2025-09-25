import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { GameState } from "@shared/schema";

interface ProductionModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameData: any;
  gameState: GameState;
  sessionId: string;
}

export function ProductionModal({ isOpen, onClose, gameData, gameState, sessionId }: ProductionModalProps) {
  const [selectedProduct, setSelectedProduct] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(1);
  const [maxQuantity, setMaxQuantity] = useState<number>(0);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const productionMutation = useMutation({
    mutationFn: async () => {
      if (!selectedProduct) {
        throw new Error("Selecione um produto para produzir");
      }

      const response = await apiRequest("POST", "/api/start-production", {
        sessionId,
        productId: selectedProduct,
        quantity,
      });

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/game", sessionId] });
      toast({
        title: "Produção Iniciada!",
        description: `Produção de ${quantity} unidades iniciada com sucesso.`,
      });
      onClose();
      resetForm();
    },
    onError: (error: any) => {
      toast({
        title: "Erro na Produção",
        description: error.message || "Não foi possível iniciar a produção",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setSelectedProduct("");
    setQuantity(1);
    setMaxQuantity(0);
  };

  useEffect(() => {
    if (selectedProduct) {
      calculateMaxQuantity();
    } else {
      setMaxQuantity(0);
    }
  }, [selectedProduct]);

  const calculateMaxQuantity = () => {
    const product = gameData.products.find((p: any) => p.id === selectedProduct);
    if (!product) return;

    const materialRequirements = product.materialRequirements as Record<string, number>;
    const inventory = gameState.inventory as Record<string, number>;
    
    let maxPossible = Infinity;
    
    Object.entries(materialRequirements).forEach(([materialId, required]) => {
      const available = inventory[materialId] || 0;
      const possible = Math.floor(available / required);
      maxPossible = Math.min(maxPossible, possible);
    });

    setMaxQuantity(maxPossible === Infinity ? 0 : maxPossible);
    setQuantity(Math.min(quantity, maxPossible === Infinity ? 0 : maxPossible));
  };

  const selectedProductData = gameData.products.find((p: any) => p.id === selectedProduct);
  const totalLaborCost = selectedProductData ? parseFloat(selectedProductData.laborCost) * quantity : 0;
  const expectedRevenue = selectedProductData ? parseFloat(selectedProductData.baseSellingPrice) * quantity : 0;
  const estimatedProfit = expectedRevenue - totalLaborCost;

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(amount);
  };

  const canAffordLabor = parseFloat(gameState.money) >= totalLaborCost;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            <i className="fas fa-cogs text-primary mr-2"></i>
            Iniciar Produção
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Product Selection */}
          <div>
            <Label htmlFor="product">Produto</Label>
            <Select value={selectedProduct} onValueChange={setSelectedProduct}>
              <SelectTrigger data-testid="select-production-product">
                <SelectValue placeholder="Selecione o produto" />
              </SelectTrigger>
              <SelectContent>
                {gameData.products.map((product: any) => (
                  <SelectItem key={product.id} value={product.id}>
                    {product.name} - {formatMoney(parseFloat(product.baseSellingPrice))}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Product Details */}
          {selectedProductData && (
            <div className="bg-muted p-4 rounded-lg">
              <h4 className="font-semibold text-foreground mb-2">{selectedProductData.name}</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Materiais necessários:</span>
                  <ul className="ml-4 list-disc">
                    {Object.entries(selectedProductData.materialRequirements as Record<string, number>).map(([materialId, required]) => {
                      const material = gameData.materials.find((m: any) => m.id === materialId);
                      const available = (gameState.inventory as Record<string, number>)[materialId] || 0;
                      return (
                        <li key={materialId} className={available >= required * quantity ? "text-success" : "text-destructive"}>
                          {material?.name}: {required} kg/unidade (Disponível: {available} kg)
                        </li>
                      );
                    })}
                  </ul>
                </div>
                <div>
                  <div className="space-y-1">
                    <div>Custo mão de obra: {formatMoney(parseFloat(selectedProductData.laborCost))}/unidade</div>
                    <div>Preço de venda: {formatMoney(parseFloat(selectedProductData.baseSellingPrice))}/unidade</div>
                    <div>Tempo produção: {selectedProductData.productionTime}h/unidade</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Quantity Selection */}
          <div>
            <Label htmlFor="production-quantity">
              Quantidade (Máximo: {maxQuantity})
            </Label>
            <Input
              id="production-quantity"
              type="number"
              min="1"
              max={maxQuantity}
              value={quantity}
              onChange={(e) => setQuantity(Math.min(maxQuantity, Math.max(1, parseInt(e.target.value) || 1)))}
              disabled={maxQuantity === 0}
              data-testid="input-production-quantity"
            />
          </div>

          {/* Cost Summary */}
          {totalLaborCost > 0 && (
            <div className="p-4 bg-muted rounded-lg">
              <h4 className="font-semibold text-foreground mb-3">Resumo da Produção</h4>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Custo Mão de Obra:</span>
                  <p className="font-semibold text-destructive" data-testid="production-labor-cost">
                    {formatMoney(totalLaborCost)}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Receita Esperada:</span>
                  <p className="font-semibold text-success" data-testid="production-revenue">
                    {formatMoney(expectedRevenue)}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Lucro Estimado:</span>
                  <p className={`font-semibold ${estimatedProfit > 0 ? 'text-success' : 'text-destructive'}`} data-testid="production-profit">
                    {formatMoney(estimatedProfit)}
                  </p>
                </div>
              </div>
              {!canAffordLabor && (
                <p className="text-destructive text-sm mt-2">
                  <i className="fas fa-exclamation-triangle mr-1"></i>
                  Dinheiro insuficiente para custos de mão de obra
                </p>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <Button 
              onClick={() => productionMutation.mutate()}
              disabled={productionMutation.isPending || !selectedProduct || maxQuantity === 0 || !canAffordLabor}
              className="flex-1"
              data-testid="button-start-production"
            >
              {productionMutation.isPending ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                  Produzindo...
                </>
              ) : (
                <>
                  <i className="fas fa-play mr-2"></i>
                  Iniciar Produção
                </>
              )}
            </Button>
            <Button variant="outline" onClick={onClose} data-testid="button-cancel-production">
              Cancelar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
