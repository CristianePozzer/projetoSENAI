import { type GameState, type InsertGameState, type Material, type Supplier, type Product, type TransportOption, type GameTransaction, type InsertGameTransaction } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Game State
  getGameState(sessionId: string): Promise<GameState | undefined>;
  createGameState(gameState: InsertGameState): Promise<GameState>;
  updateGameState(sessionId: string, updates: Partial<GameState>): Promise<GameState>;

  // Game Data
  getAllMaterials(): Promise<Material[]>;
  getAllSuppliers(): Promise<Supplier[]>;
  getAllProducts(): Promise<Product[]>;
  getAllTransportOptions(): Promise<TransportOption[]>;
  
  // Transactions
  addTransaction(transaction: InsertGameTransaction): Promise<GameTransaction>;
  getTransactions(gameStateId: string): Promise<GameTransaction[]>;
}

export class MemStorage implements IStorage {
  private gameStates: Map<string, GameState> = new Map();
  private materials: Map<string, Material> = new Map();
  private suppliers: Map<string, Supplier> = new Map();
  private products: Map<string, Product> = new Map();
  private transportOptions: Map<string, TransportOption> = new Map();
  private transactions: Map<string, GameTransaction> = new Map();

  constructor() {
    this.initializeGameData();
  }

  private initializeGameData() {
    // Initialize materials
    const materialsData = [
      { id: "ferro", name: "Ferro", basePrice: "20", unit: "kg" },
      { id: "madeira", name: "Madeira", basePrice: "12", unit: "kg" },
      { id: "plastico", name: "Plástico", basePrice: "16", unit: "kg" },
    ];

    materialsData.forEach(material => {
      this.materials.set(material.id, material as Material);
    });

    // Initialize suppliers
    const suppliersData = [
      {
        id: "premium",
        name: "Fornecedor Premium",
        priceMultiplier: "1.25",
        qualityRating: 5,
        deliveryDays: 2,
        description: "Qualidade premium com entrega rápida"
      },
      {
        id: "economico",
        name: "Fornecedor Econômico",
        priceMultiplier: "0.75",
        qualityRating: 2,
        deliveryDays: 7,
        description: "Preços baixos, qualidade básica"
      },
      {
        id: "medio",
        name: "Fornecedor Médio",
        priceMultiplier: "1.0",
        qualityRating: 3,
        deliveryDays: 4,
        description: "Qualidade balanceada"
      },
    ];

    suppliersData.forEach(supplier => {
      this.suppliers.set(supplier.id, supplier as Supplier);
    });

    // Initialize products
    const productsData = [
      {
        id: "produto-a",
        name: "Produto A",
        materialRequirements: { ferro: 2, madeira: 1 },
        laborCost: "15",
        baseSellingPrice: "85",
        productionTime: 4
      },
      {
        id: "produto-b",
        name: "Produto B",
        materialRequirements: { ferro: 1, plastico: 3, madeira: 2 },
        laborCost: "25",
        baseSellingPrice: "125",
        productionTime: 6
      },
      {
        id: "produto-c",
        name: "Produto C",
        materialRequirements: { ferro: 3, plastico: 2, madeira: 3 },
        laborCost: "40",
        baseSellingPrice: "200",
        productionTime: 10
      },
    ];

    productsData.forEach(product => {
      this.products.set(product.id, product as Product);
    });

    // Initialize transport options
    const transportData = [
      {
        id: "basico",
        name: "Transporte Básico",
        cost: "150",
        deliveryDays: 6,
        description: "5-7 dias úteis"
      },
      {
        id: "expresso",
        name: "Transporte Expresso",
        cost: "320",
        deliveryDays: 3,
        description: "2-3 dias úteis"
      },
      {
        id: "premium",
        name: "Transporte Premium",
        cost: "580",
        deliveryDays: 1,
        description: "24 horas"
      },
    ];

    transportData.forEach(transport => {
      this.transportOptions.set(transport.id, transport as TransportOption);
    });
  }

  async getGameState(sessionId: string): Promise<GameState | undefined> {
    return Array.from(this.gameStates.values()).find(
      (state) => state.sessionId === sessionId
    );
  }

  async createGameState(insertState: InsertGameState): Promise<GameState> {
    const id = randomUUID();
    const gameState: GameState = {
      id,
      sessionId: insertState.sessionId,
      money: insertState.money || "50000",
      round: insertState.round || 1,
      factoryLevel: insertState.factoryLevel || 1,
      totalProfit: insertState.totalProfit || "0",
      companyHealth: insertState.companyHealth || "Saudável",
      inventory: insertState.inventory || {},
      employees: insertState.employees || [],
      gameOver: insertState.gameOver || false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.gameStates.set(id, gameState);
    return gameState;
  }

  async updateGameState(sessionId: string, updates: Partial<GameState>): Promise<GameState> {
    const existing = await this.getGameState(sessionId);
    if (!existing) {
      throw new Error("Game state not found");
    }
    
    const updated: GameState = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
    };
    
    this.gameStates.set(existing.id, updated);
    return updated;
  }

  async getAllMaterials(): Promise<Material[]> {
    return Array.from(this.materials.values());
  }

  async getAllSuppliers(): Promise<Supplier[]> {
    return Array.from(this.suppliers.values());
  }

  async getAllProducts(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  async getAllTransportOptions(): Promise<TransportOption[]> {
    return Array.from(this.transportOptions.values());
  }

  async addTransaction(insertTransaction: InsertGameTransaction): Promise<GameTransaction> {
    const id = randomUUID();
    const transaction: GameTransaction = {
      id,
      gameStateId: insertTransaction.gameStateId,
      type: insertTransaction.type,
      amount: insertTransaction.amount,
      description: insertTransaction.description,
      metadata: insertTransaction.metadata || null,
      createdAt: new Date(),
    };
    this.transactions.set(id, transaction);
    return transaction;
  }

  async getTransactions(gameStateId: string): Promise<GameTransaction[]> {
    return Array.from(this.transactions.values()).filter(
      (transaction) => transaction.gameStateId === gameStateId
    );
  }
}

export const storage = new MemStorage();
