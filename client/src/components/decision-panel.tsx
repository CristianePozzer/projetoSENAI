import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MaterialPurchaseModal } from "@/components/material-purchase-modal";
import { EmployeeHireModal } from "@/components/employee-hire-modal";
import { ProductionModal } from "@/components/production-modal";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { GameState } from "@shared/schema";

interface DecisionPanelProps {
  gameState: GameState;
  gameData: any;
  sessionId: string;
}

export function DecisionPanel({ gameState, gameData, sessionId }: DecisionPanelProps) {
  const [showMaterialModal, setShowMaterialModal] = useState(false);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [showProductionModal, setShowProductionModal] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const upgradeFactoryMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/upgrade-factory", {
        sessionId,
        upgradeType: "general",
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/game", sessionId] });
      toast({
        title: "Fábrica Melhorada!",
        description: "Sua fábrica foi melhorada com sucesso.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Não foi possível melhorar a fábrica",
        variant: "destructive",
      });
    },
  });

  const advanceRoundMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/advance-round", { sessionId });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/game", sessionId] });
      toast({
        title: "Nova Rodada",
        description: "Rodada avançada com sucesso!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message || "Não foi possível avançar a rodada",
        variant: "destructive",
      });
    },
  });

  const inventory = gameState.inventory as Record<string, number>;
  const hasInventory = Object.values(inventory).some(qty => qty > 0);
  const upgradeCost = gameState.factoryLevel * 10000;
  const canUpgrade = parseFloat(gameState.money) >= upgradeCost && gameState.factoryLevel < 5;

  return (
    <>
      <div className="bg-card rounded-lg shadow-sm border border-border p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-foreground">
            <i className="fas fa-lightbulb text-warning mr-2"></i>
            Tome sua Decisão Empresarial
          </h2>
          <Button 
            onClick={() => advanceRoundMutation.mutate()}
            disabled={advanceRoundMutation.isPending || gameState.gameOver}
            variant="outline"
            data-testid="button-advance-round"
          >
            {advanceRoundMutation.isPending ? "Avançando..." : "Próxima Rodada"}
          </Button>
        </div>
        
        <p className="text-muted-foreground mb-6">
          {gameState.round === 1 
            ? `Você iniciou sua empresa com R$ 50.000. Escolha sua primeira ação estratégica para fazer seu negócio crescer.`
            : `Rodada ${gameState.round}: Continue expandindo seu negócio e maximizando seus lucros.`
          }
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Buy Raw Materials */}
          <div 
            className="border border-border rounded-lg p-4 hover:border-primary hover:shadow-md transition-all cursor-pointer"
            onClick={() => setShowMaterialModal(true)}
            data-testid="card-buy-materials"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-foreground">
                <i className="fas fa-boxes text-primary mr-2"></i>
                Comprar Matéria-Prima
              </h3>
              <Badge variant="outline" className="bg-primary/10 text-primary">BÁSICO</Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              Adquira materiais essenciais para começar a produção. Diferentes fornecedores oferecem preços variados.
            </p>
            <div className="text-xs text-muted-foreground space-y-1">
              <div>• Ferro: R$ 15-25/kg</div>
              <div>• Madeira: R$ 8-15/kg</div>
              <div>• Plástico: R$ 12-20/kg</div>
            </div>
          </div>

          {/* Upgrade Factory */}
          <div 
            className={`border border-border rounded-lg p-4 transition-all ${
              canUpgrade ? "hover:border-primary hover:shadow-md cursor-pointer" : "opacity-60"
            }`}
            onClick={() => canUpgrade && upgradeFactoryMutation.mutate()}
            data-testid="card-upgrade-factory"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-foreground">
                <i className="fas fa-wrench text-warning mr-2"></i>
                Melhorar Fábrica
              </h3>
              <Badge variant={canUpgrade ? "outline" : "secondary"} className={canUpgrade ? "bg-success/10 text-success" : ""}>
                {canUpgrade ? `R$ ${upgradeCost.toLocaleString()}` : "INDISPONÍVEL"}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              Melhore seus equipamentos para aumentar eficiência e reduzir custos de produção.
            </p>
            <div className="text-xs text-muted-foreground">
              {canUpgrade 
                ? `Nível ${gameState.factoryLevel} → ${gameState.factoryLevel + 1}`
                : gameState.factoryLevel >= 5 
                  ? "Nível máximo atingido"
                  : "Dinheiro insuficiente"
              }
            </div>
          </div>

          {/* Hire Workers */}
          <div 
            className="border border-border rounded-lg p-4 hover:border-primary hover:shadow-md transition-all cursor-pointer"
            onClick={() => setShowEmployeeModal(true)}
            data-testid="card-hire-employees"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-foreground">
                <i className="fas fa-users text-success mr-2"></i>
                Contratar Funcionários
              </h3>
              <Badge variant="outline" className="bg-success/10 text-success">DISPONÍVEL</Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              Contrate trabalhadores especializados para acelerar a produção e qualidade.
            </p>
            <div className="text-xs text-muted-foreground space-y-1">
              <div>• Operário: R$ 2.500/mês</div>
              <div>• Especialista: R$ 4.500/mês</div>
              <div>• Gerente: R$ 8.000/mês</div>
            </div>
          </div>

          {/* Start Production */}
          <div 
            className={`border border-border rounded-lg p-4 transition-all ${
              hasInventory ? "hover:border-primary hover:shadow-md cursor-pointer" : "opacity-60"
            }`}
            onClick={() => hasInventory && setShowProductionModal(true)}
            data-testid="card-start-production"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-foreground">
                <i className="fas fa-cogs text-destructive mr-2"></i>
                Iniciar Produção
              </h3>
              <Badge variant={hasInventory ? "outline" : "secondary"} className={hasInventory ? "bg-success/10 text-success" : ""}>
                {hasInventory ? "DISPONÍVEL" : "SEM MATERIAL"}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              Comece a produzir seus produtos usando a matéria-prima disponível.
            </p>
            <div className="text-xs text-muted-foreground">
              {hasInventory ? "Material disponível no estoque" : "Requer: Estoque de materiais"}
            </div>
          </div>
        </div>
      </div>

      <MaterialPurchaseModal
        isOpen={showMaterialModal}
        onClose={() => setShowMaterialModal(false)}
        gameData={gameData}
        sessionId={sessionId}
      />

      <EmployeeHireModal
        isOpen={showEmployeeModal}
        onClose={() => setShowEmployeeModal(false)}
        sessionId={sessionId}
      />

      <ProductionModal
        isOpen={showProductionModal}
        onClose={() => setShowProductionModal(false)}
        gameData={gameData}
        gameState={gameState}
        sessionId={sessionId}
      />
    </>
  );
}
