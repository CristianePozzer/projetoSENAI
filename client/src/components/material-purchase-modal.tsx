import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface MaterialPurchaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameData: any;
  sessionId: string;
}

export function MaterialPurchaseModal({ isOpen, onClose, gameData, sessionId }: MaterialPurchaseModalProps) {
  const [selectedSupplier, setSelectedSupplier] = useState<string>("");
  const [selectedTransport, setSelectedTransport] = useState<string>("");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [totalCost, setTotalCost] = useState(0);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const purchaseMutation = useMutation({
    mutationFn: async () => {
      const materials = Object.entries(quantities)
        .filter(([_, qty]) => qty > 0)
        .map(([materialId, quantity]) => ({ materialId, quantity }));

      if (materials.length === 0) {
        throw new Error("Selecione pelo menos um material para comprar");
      }

      if (!selectedSupplier || !selectedTransport) {
        throw new Error("Selecione um fornecedor e opção de transporte");
      }

      const response = await apiRequest("POST", "/api/purchase-materials", {
        sessionId,
        supplierId: selectedSupplier,
        materials,
        transportOptionId: selectedTransport,
      });

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/game", sessionId] });
      toast({
        title: "Compra Realizada!",
        description: "Materiais comprados com sucesso.",
      });
      onClose();
      resetForm();
    },
    onError: (error: any) => {
      toast({
        title: "Erro na Compra",
        description: error.message || "Não foi possível realizar a compra",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setSelectedSupplier("");
    setSelectedTransport("");
    setQuantities({});
    setTotalCost(0);
  };

  useEffect(() => {
    if (selectedSupplier && selectedTransport) {
      calculateTotalCost();
    } else {
      setTotalCost(0);
    }
  }, [selectedSupplier, selectedTransport, quantities]);

  const calculateTotalCost = () => {
    const supplier = gameData.suppliers.find((s: any) => s.id === selectedSupplier);
    const transport = gameData.transportOptions.find((t: any) => t.id === selectedTransport);
    
    if (!supplier || !transport) return;

    let materialCost = 0;
    
    Object.entries(quantities).forEach(([materialId, quantity]) => {
      if (quantity > 0) {
        const material = gameData.materials.find((m: any) => m.id === materialId);
        if (material) {
          const price = parseFloat(material.basePrice) * parseFloat(supplier.priceMultiplier);
          materialCost += price * quantity;
        }
      }
    });

    const transportCost = parseFloat(transport.cost);
    setTotalCost(materialCost + transportCost);
  };

  const formatMoney = (amount: number | string) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(typeof amount === 'string' ? parseFloat(amount) : amount);
  };

  const getMaterialPrice = (materialId: string) => {
    if (!selectedSupplier) return 0;
    const material = gameData.materials.find((m: any) => m.id === materialId);
    const supplier = gameData.suppliers.find((s: any) => s.id === selectedSupplier);
    if (!material || !supplier) return 0;
    return parseFloat(material.basePrice) * parseFloat(supplier.priceMultiplier);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            <i className="fas fa-shopping-cart text-primary mr-2"></i>
            Comprar Matéria-Prima
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Supplier Selection */}
          <div>
            <Label htmlFor="supplier">Escolha o Fornecedor</Label>
            <Select value={selectedSupplier} onValueChange={setSelectedSupplier}>
              <SelectTrigger data-testid="select-supplier">
                <SelectValue placeholder="Selecione um fornecedor" />
              </SelectTrigger>
              <SelectContent>
                {gameData.suppliers.map((supplier: any) => (
                  <SelectItem key={supplier.id} value={supplier.id}>
                    {supplier.name} - {supplier.description}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Transport Selection */}
          <div>
            <Label htmlFor="transport">Escolha o Transporte</Label>
            <Select value={selectedTransport} onValueChange={setSelectedTransport}>
              <SelectTrigger data-testid="select-transport-modal">
                <SelectValue placeholder="Selecione o transporte" />
              </SelectTrigger>
              <SelectContent>
                {gameData.transportOptions.map((option: any) => (
                  <SelectItem key={option.id} value={option.id}>
                    {option.name} - {formatMoney(option.cost)} ({option.description})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Material Quantities */}
          {selectedSupplier && (
            <div>
              <Label>Quantidades (kg)</Label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                {gameData.materials.map((material: any) => (
                  <div key={material.id} className="space-y-2">
                    <Label htmlFor={`quantity-${material.id}`}>
                      {material.name} - {formatMoney(getMaterialPrice(material.id))}/kg
                    </Label>
                    <Input
                      id={`quantity-${material.id}`}
                      type="number"
                      placeholder="0"
                      value={quantities[material.id] || ""}
                      onChange={(e) => 
                        setQuantities(prev => ({
                          ...prev,
                          [material.id]: parseInt(e.target.value) || 0
                        }))
                      }
                      data-testid={`input-quantity-${material.id}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Total Cost */}
          {totalCost > 0 && (
            <div className="p-4 bg-muted rounded-lg">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-foreground">Custo Total:</span>
                <span className="text-xl font-bold text-primary" data-testid="modal-total-cost">
                  {formatMoney(totalCost)}
                </span>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <Button 
              onClick={() => purchaseMutation.mutate()}
              disabled={purchaseMutation.isPending || totalCost === 0}
              className="flex-1"
              data-testid="button-confirm-purchase"
            >
              {purchaseMutation.isPending ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                  Processando...
                </>
              ) : (
                <>
                  <i className="fas fa-shopping-cart mr-2"></i>
                  Confirmar Compra
                </>
              )}
            </Button>
            <Button variant="outline" onClick={onClose} data-testid="button-cancel-purchase">
              Cancelar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
