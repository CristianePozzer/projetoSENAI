import { Progress } from "@/components/ui/progress";
import type { GameState } from "@shared/schema";

interface SidebarProps {
  gameState: GameState;
}

export function Sidebar({ gameState }: SidebarProps) {
  const formatMoney = (amount: string) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(parseFloat(amount));
  };

  const inventory = gameState.inventory as Record<string, number>;
  const employees = gameState.employees as any[];

  const progressPercentage = (gameState.round / 10) * 100;

  return (
    <aside className="lg:col-span-1">
      <div className="bg-card rounded-lg shadow-sm border border-border p-6 space-y-6">
        {/* Company Status */}
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-4">Status da Empresa</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Saúde:</span>
              <span className="text-sm font-medium text-success" data-testid="company-health">
                {gameState.companyHealth}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Lucro Total:</span>
              <span className="text-sm font-medium" data-testid="total-profit">
                {formatMoney(gameState.totalProfit)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Nível Fábrica:</span>
              <span className="text-sm font-medium" data-testid="factory-level">
                {gameState.factoryLevel}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Funcionários:</span>
              <span className="text-sm font-medium" data-testid="employee-count">
                {employees.length}
              </span>
            </div>
          </div>
        </div>

        {/* Current Inventory */}
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-4">Estoque Atual</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Ferro:</span>
              <span className="text-sm font-medium" data-testid="inventory-ferro">
                {inventory.ferro || 0} kg
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Madeira:</span>
              <span className="text-sm font-medium" data-testid="inventory-madeira">
                {inventory.madeira || 0} kg
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Plástico:</span>
              <span className="text-sm font-medium" data-testid="inventory-plastico">
                {inventory.plastico || 0} kg
              </span>
            </div>
          </div>
        </div>

        {/* Progress Indicator */}
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-4">Progresso</h3>
          <Progress value={progressPercentage} className="w-full" data-testid="game-progress" />
          <p className="text-xs text-muted-foreground mt-2">
            {Math.round(progressPercentage)}% - {progressPercentage < 25 ? "Iniciante" : 
             progressPercentage < 50 ? "Intermediário" : 
             progressPercentage < 75 ? "Avançado" : "Expert"}
          </p>
        </div>
      </div>
    </aside>
  );
}
