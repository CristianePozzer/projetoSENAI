import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface EmployeeHireModalProps {
  isOpen: boolean;
  onClose: () => void;
  sessionId: string;
}

export function EmployeeHireModal({ isOpen, onClose, sessionId }: EmployeeHireModalProps) {
  const [employeeType, setEmployeeType] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(1);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const hireMutation = useMutation({
    mutationFn: async () => {
      if (!employeeType) {
        throw new Error("Selecione um tipo de funcionário");
      }

      const response = await apiRequest("POST", "/api/hire-employees", {
        sessionId,
        employeeType,
        quantity,
      });

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/game", sessionId] });
      toast({
        title: "Funcionários Contratados!",
        description: `${quantity} ${employeeType}(s) contratado(s) com sucesso.`,
      });
      onClose();
      resetForm();
    },
    onError: (error: any) => {
      toast({
        title: "Erro na Contratação",
        description: error.message || "Não foi possível contratar funcionários",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setEmployeeType("");
    setQuantity(1);
  };

  const employeeTypes = [
    {
      id: "operario",
      name: "Operário",
      salary: 2500,
      description: "Trabalhador básico para produção",
      benefits: ["Produção básica", "Baixo custo"]
    },
    {
      id: "especialista", 
      name: "Especialista",
      salary: 4500,
      description: "Trabalhador especializado",
      benefits: ["Maior eficiência", "Melhor qualidade"]
    },
    {
      id: "gerente",
      name: "Gerente",
      salary: 8000,
      description: "Gestor experiente",
      benefits: ["Supervisão", "Otimização de processos", "Reduz custos"]
    }
  ];

  const selectedEmployee = employeeTypes.find(emp => emp.id === employeeType);
  const totalCost = selectedEmployee ? selectedEmployee.salary * quantity : 0;

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(amount);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            <i className="fas fa-users text-success mr-2"></i>
            Contratar Funcionários
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Employee Type Selection */}
          <div>
            <Label htmlFor="employee-type">Tipo de Funcionário</Label>
            <Select value={employeeType} onValueChange={setEmployeeType}>
              <SelectTrigger data-testid="select-employee-type">
                <SelectValue placeholder="Selecione o tipo de funcionário" />
              </SelectTrigger>
              <SelectContent>
                {employeeTypes.map((emp) => (
                  <SelectItem key={emp.id} value={emp.id}>
                    {emp.name} - {formatMoney(emp.salary)}/mês
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Employee Details */}
          {selectedEmployee && (
            <div className="bg-muted p-4 rounded-lg">
              <h4 className="font-semibold text-foreground mb-2">{selectedEmployee.name}</h4>
              <p className="text-sm text-muted-foreground mb-3">{selectedEmployee.description}</p>
              <div>
                <span className="text-sm font-medium text-foreground">Benefícios:</span>
                <ul className="text-sm text-muted-foreground ml-4 list-disc">
                  {selectedEmployee.benefits.map((benefit, index) => (
                    <li key={index}>{benefit}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Quantity Selection */}
          <div>
            <Label htmlFor="quantity">Quantidade</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              max="10"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
              data-testid="input-employee-quantity"
            />
          </div>

          {/* Total Cost */}
          {totalCost > 0 && (
            <div className="p-4 bg-muted rounded-lg">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-foreground">Custo Total:</span>
                <span className="text-xl font-bold text-primary" data-testid="employee-total-cost">
                  {formatMoney(totalCost)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Valor cobrado imediatamente + salário mensal
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <Button 
              onClick={() => hireMutation.mutate()}
              disabled={hireMutation.isPending || !employeeType}
              className="flex-1"
              data-testid="button-confirm-hire"
            >
              {hireMutation.isPending ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                  Contratando...
                </>
              ) : (
                <>
                  <i className="fas fa-handshake mr-2"></i>
                  Contratar
                </>
              )}
            </Button>
            <Button variant="outline" onClick={onClose} data-testid="button-cancel-hire">
              Cancelar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
