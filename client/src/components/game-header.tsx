import { Badge } from "@/components/ui/badge";
import type { GameState } from "@shared/schema";

interface GameHeaderProps {
  gameState: GameState;
}

export function GameHeader({ gameState }: GameHeaderProps) {
  const formatMoney = (amount: string) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(parseFloat(amount));
  };

  const getHealthColor = (health: string) => {
    switch (health) {
      case "Próspera": return "text-success";
      case "Saudável": return "text-success";
      case "Instável": return "text-warning";
      case "Crítica": return "text-destructive";
      case "Falência": return "text-destructive";
      default: return "text-muted-foreground";
    }
  };

  return (
    <header className="bg-card border-b border-border shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-bold text-foreground">
              <i className="fas fa-industry text-primary mr-2"></i>
              Simulador Empresarial
            </h1>
            <Badge variant="secondary" data-testid="level-badge">
              Nível {gameState.factoryLevel}
            </Badge>
          </div>
          <div className="flex items-center space-x-6">
            <div className="flex items-center bg-success/10 text-success px-3 py-2 rounded-lg font-semibold" data-testid="money-display">
              <i className="fas fa-dollar-sign mr-2"></i>
              <span>{formatMoney(gameState.money)}</span>
            </div>
            <div className="text-sm text-muted-foreground">
              Rodada: <span className="font-semibold" data-testid="round-display">{gameState.round}</span>/10
            </div>
            <div className={`text-sm font-medium ${getHealthColor(gameState.companyHealth)}`} data-testid="health-display">
              <i className="fas fa-heart mr-1"></i>
              {gameState.companyHealth}
            </div>
            {gameState.gameOver && (
              <Badge variant="destructive" data-testid="game-over-badge">
                Jogo Encerrado
              </Badge>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
