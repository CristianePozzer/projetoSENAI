import { useParams } from "wouter";
import { useGameState } from "@/hooks/use-game-state";
import { GameHeader } from "@/components/game-header";
import { Sidebar } from "@/components/sidebar";
import { DecisionPanel } from "@/components/decision-panel";
import { MarketInfo } from "@/components/market-info";
import { CostCalculator } from "@/components/cost-calculator";
import { Skeleton } from "@/components/ui/skeleton";

export default function Game() {
  const { sessionId = "default" } = useParams();
  const { gameState, gameData, isLoading, error } = useGameState(sessionId);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-6">
          <Skeleton className="h-16 w-full mb-6" />
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <Skeleton className="h-96 w-full" />
            <div className="lg:col-span-3 space-y-6">
              <Skeleton className="h-64 w-full" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-48 w-full" />
              </div>
              <Skeleton className="h-40 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !gameState || !gameData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-destructive mb-4">Erro ao carregar o jogo</h1>
          <p className="text-muted-foreground">
            {error?.message || "Não foi possível carregar os dados do jogo"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <GameHeader gameState={gameState} />
      
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <Sidebar gameState={gameState} />
          
          <main className="lg:col-span-3">
            <DecisionPanel 
              gameState={gameState} 
              gameData={gameData}
              sessionId={sessionId}
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <MarketInfo products={gameData.products} />
              <div className="bg-card rounded-lg shadow-sm border border-border p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">
                  <i className="fas fa-truck text-warning mr-2"></i>
                  Opções de Transporte
                </h3>
                <div className="space-y-3">
                  {gameData.transportOptions.map((option) => (
                    <div key={option.id} className="border border-border rounded-lg p-3">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium">{option.name}</span>
                        <span className="text-sm text-success">R$ {option.cost}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{option.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <CostCalculator 
              gameData={gameData}
              gameState={gameState}
            />
          </main>
        </div>
      </div>
    </div>
  );
}
