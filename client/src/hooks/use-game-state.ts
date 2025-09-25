import { useQuery } from "@tanstack/react-query";
import type { GameState } from "@shared/schema";

interface GameData {
  materials: any[];
  suppliers: any[];
  products: any[];
  transportOptions: any[];
}

interface UseGameStateReturn {
  gameState: GameState | null;
  gameData: GameData | null;
  isLoading: boolean;
  error: Error | null;
}

export function useGameState(sessionId: string): UseGameStateReturn {
  const gameStateQuery = useQuery<GameState>({
    queryKey: ["/api/game", sessionId],
  });

  const gameDataQuery = useQuery<GameData>({
    queryKey: ["/api/game-data"],
  });

  return {
    gameState: gameStateQuery.data || null,
    gameData: gameDataQuery.data || null,
    isLoading: gameStateQuery.isLoading || gameDataQuery.isLoading,
    error: gameStateQuery.error || gameDataQuery.error,
  };
}
