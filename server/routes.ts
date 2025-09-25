import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { purchaseMaterialSchema, hireEmployeeSchema, startProductionSchema, upgradeFactorySchema } from "@shared/schema";
import { randomUUID } from "crypto";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Initialize or get game state
  app.get("/api/game/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      let gameState = await storage.getGameState(sessionId);
      
      if (!gameState) {
        gameState = await storage.createGameState({
          sessionId,
          money: "50000",
          round: 1,
          factoryLevel: 1,
          totalProfit: "0",
          companyHealth: "Saudável",
          inventory: { ferro: 0, madeira: 0, plastico: 0 },
          employees: [],
          gameOver: false,
        });
      }
      
      res.json(gameState);
    } catch (error) {
      res.status(500).json({ message: "Failed to get game state" });
    }
  });

  // Get game data (materials, suppliers, etc.)
  app.get("/api/game-data", async (req, res) => {
    try {
      const [materials, suppliers, products, transportOptions] = await Promise.all([
        storage.getAllMaterials(),
        storage.getAllSuppliers(),
        storage.getAllProducts(),
        storage.getAllTransportOptions(),
      ]);
      
      res.json({
        materials,
        suppliers,
        products,
        transportOptions,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to get game data" });
    }
  });

  // Purchase materials
  app.post("/api/purchase-materials", async (req, res) => {
    try {
      const data = purchaseMaterialSchema.parse(req.body);
      const gameState = await storage.getGameState(data.sessionId);
      
      if (!gameState) {
        return res.status(404).json({ message: "Game not found" });
      }

      if (gameState.gameOver) {
        return res.status(400).json({ message: "Game is over" });
      }

      const [materials, suppliers, transportOptions] = await Promise.all([
        storage.getAllMaterials(),
        storage.getAllSuppliers(),
        storage.getAllTransportOptions(),
      ]);

      const supplier = suppliers.find(s => s.id === data.supplierId);
      const transport = transportOptions.find(t => t.id === data.transportOptionId);
      
      if (!supplier || !transport) {
        return res.status(400).json({ message: "Invalid supplier or transport option" });
      }

      let totalCost = parseFloat(transport.cost);
      const newInventory = { ...(gameState.inventory as Record<string, number>) };

      // Calculate material costs
      for (const item of data.materials) {
        const material = materials.find(m => m.id === item.materialId);
        if (!material) {
          return res.status(400).json({ message: `Material ${item.materialId} not found` });
        }
        
        const materialCost = parseFloat(material.basePrice) * parseFloat(supplier.priceMultiplier) * item.quantity;
        totalCost += materialCost;
        
        // Update inventory
        newInventory[item.materialId] = (newInventory[item.materialId] || 0) + item.quantity;
      }

      const currentMoney = parseFloat(gameState.money);
      if (currentMoney < totalCost) {
        return res.status(400).json({ message: "Insufficient funds" });
      }

      // Update game state
      const updatedGameState = await storage.updateGameState(data.sessionId, {
        money: (currentMoney - totalCost).toString(),
        inventory: newInventory,
      });

      // Add transaction
      await storage.addTransaction({
        gameStateId: gameState.id,
        type: "purchase",
        amount: (-totalCost).toString(),
        description: `Compra de materiais - ${supplier.name}`,
        metadata: { supplier: supplier.name, materials: data.materials, transport: transport.name },
      });

      res.json(updatedGameState);
    } catch (error) {
      console.error("Purchase error:", error);
      res.status(400).json({ message: "Invalid purchase data" });
    }
  });

  // Hire employees
  app.post("/api/hire-employees", async (req, res) => {
    try {
      const data = hireEmployeeSchema.parse(req.body);
      const gameState = await storage.getGameState(data.sessionId);
      
      if (!gameState) {
        return res.status(404).json({ message: "Game not found" });
      }

      if (gameState.gameOver) {
        return res.status(400).json({ message: "Game is over" });
      }

      const employeeCosts = {
        operario: 2500,
        especialista: 4500,
        gerente: 8000,
      };

      const totalCost = employeeCosts[data.employeeType] * data.quantity;
      const currentMoney = parseFloat(gameState.money);

      if (currentMoney < totalCost) {
        return res.status(400).json({ message: "Insufficient funds to hire employees" });
      }

      // Update employees
      const newEmployees = [...(gameState.employees as any[])];
      for (let i = 0; i < data.quantity; i++) {
        newEmployees.push({
          id: randomUUID(),
          type: data.employeeType,
          salary: employeeCosts[data.employeeType],
          hiredAt: new Date().toISOString(),
        });
      }

      const updatedGameState = await storage.updateGameState(data.sessionId, {
        money: (currentMoney - totalCost).toString(),
        employees: newEmployees,
      });

      // Add transaction
      await storage.addTransaction({
        gameStateId: gameState.id,
        type: "hire",
        amount: (-totalCost).toString(),
        description: `Contratação de ${data.quantity} ${data.employeeType}(s)`,
        metadata: { employeeType: data.employeeType, quantity: data.quantity },
      });

      res.json(updatedGameState);
    } catch (error) {
      console.error("Hire error:", error);
      res.status(400).json({ message: "Invalid hire data" });
    }
  });

  // Start production
  app.post("/api/start-production", async (req, res) => {
    try {
      const data = startProductionSchema.parse(req.body);
      const gameState = await storage.getGameState(data.sessionId);
      
      if (!gameState) {
        return res.status(404).json({ message: "Game not found" });
      }

      if (gameState.gameOver) {
        return res.status(400).json({ message: "Game is over" });
      }

      const products = await storage.getAllProducts();
      const product = products.find(p => p.id === data.productId);
      
      if (!product) {
        return res.status(400).json({ message: "Product not found" });
      }

      // Check if we have enough materials
      const materialRequirements = product.materialRequirements as Record<string, number>;
      const currentInventory = gameState.inventory as Record<string, number>;
      
      for (const [materialId, required] of Object.entries(materialRequirements)) {
        const available = currentInventory[materialId] || 0;
        const totalRequired = required * data.quantity;
        
        if (available < totalRequired) {
          return res.status(400).json({ 
            message: `Insufficient ${materialId}. Required: ${totalRequired}, Available: ${available}` 
          });
        }
      }

      // Calculate costs
      const laborCost = parseFloat(product.laborCost) * data.quantity;
      const currentMoney = parseFloat(gameState.money);

      if (currentMoney < laborCost) {
        return res.status(400).json({ message: "Insufficient funds for labor costs" });
      }

      // Update inventory (consume materials)
      const newInventory = { ...currentInventory };
      for (const [materialId, required] of Object.entries(materialRequirements)) {
        newInventory[materialId] -= required * data.quantity;
      }

      // Calculate revenue (with some market variance)
      const marketMultiplier = 0.9 + Math.random() * 0.2; // 90% to 110% of base price
      const revenue = parseFloat(product.baseSellingPrice) * data.quantity * marketMultiplier;
      const profit = revenue - laborCost;

      const updatedGameState = await storage.updateGameState(data.sessionId, {
        money: (currentMoney - laborCost + revenue).toString(),
        inventory: newInventory,
        totalProfit: (parseFloat(gameState.totalProfit) + profit).toString(),
      });

      // Add transaction
      await storage.addTransaction({
        gameStateId: gameState.id,
        type: "production",
        amount: profit.toString(),
        description: `Produção de ${data.quantity} ${product.name}`,
        metadata: { 
          productId: data.productId, 
          quantity: data.quantity, 
          revenue: revenue.toString(),
          laborCost: laborCost.toString(),
          marketMultiplier 
        },
      });

      res.json(updatedGameState);
    } catch (error) {
      console.error("Production error:", error);
      res.status(400).json({ message: "Invalid production data" });
    }
  });

  // Upgrade factory
  app.post("/api/upgrade-factory", async (req, res) => {
    try {
      const data = upgradeFactorySchema.parse(req.body);
      const gameState = await storage.getGameState(data.sessionId);
      
      if (!gameState) {
        return res.status(404).json({ message: "Game not found" });
      }

      if (gameState.gameOver) {
        return res.status(400).json({ message: "Game is over" });
      }

      const upgradeCost = gameState.factoryLevel * 10000; // Cost increases with level
      const currentMoney = parseFloat(gameState.money);

      if (currentMoney < upgradeCost) {
        return res.status(400).json({ message: "Insufficient funds for factory upgrade" });
      }

      const updatedGameState = await storage.updateGameState(data.sessionId, {
        money: (currentMoney - upgradeCost).toString(),
        factoryLevel: gameState.factoryLevel + 1,
      });

      // Add transaction
      await storage.addTransaction({
        gameStateId: gameState.id,
        type: "upgrade",
        amount: (-upgradeCost).toString(),
        description: `Upgrade da fábrica para nível ${updatedGameState.factoryLevel}`,
        metadata: { upgradeType: data.upgradeType, newLevel: updatedGameState.factoryLevel },
      });

      res.json(updatedGameState);
    } catch (error) {
      console.error("Upgrade error:", error);
      res.status(400).json({ message: "Invalid upgrade data" });
    }
  });

  // Get transactions
  app.get("/api/transactions/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const gameState = await storage.getGameState(sessionId);
      
      if (!gameState) {
        return res.status(404).json({ message: "Game not found" });
      }
      
      const transactions = await storage.getTransactions(gameState.id);
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ message: "Failed to get transactions" });
    }
  });

  // Advance game round
  app.post("/api/advance-round", async (req, res) => {
    try {
      const { sessionId } = req.body;
      const gameState = await storage.getGameState(sessionId);
      
      if (!gameState) {
        return res.status(404).json({ message: "Game not found" });
      }

      if (gameState.gameOver) {
        return res.status(400).json({ message: "Game is over" });
      }

      const currentMoney = parseFloat(gameState.money);
      let newHealth = gameState.companyHealth;
      let gameOver = false;

      // Check for bankruptcy
      if (currentMoney < 1000) {
        newHealth = "Falência";
        gameOver = true;
      } else if (currentMoney < 5000) {
        newHealth = "Crítica";
      } else if (currentMoney < 15000) {
        newHealth = "Instável";
      } else if (currentMoney > 100000) {
        newHealth = "Próspera";
      } else {
        newHealth = "Saudável";
      }

      // Deduct monthly employee salaries
      const monthlySalaries = (gameState.employees as any[]).reduce((total: number, emp: any) => total + emp.salary, 0);
      const newMoney = Math.max(0, currentMoney - monthlySalaries);

      const updatedGameState = await storage.updateGameState(sessionId, {
        money: newMoney.toString(),
        round: gameState.round + 1,
        companyHealth: newHealth,
        gameOver: gameOver || gameState.round >= 10,
      });

      if (monthlySalaries > 0) {
        await storage.addTransaction({
          gameStateId: gameState.id,
          type: "purchase",
          amount: (-monthlySalaries).toString(),
          description: "Pagamento de salários mensais",
          metadata: { employeeCount: (gameState.employees as any[]).length },
        });
      }

      res.json(updatedGameState);
    } catch (error) {
      console.error("Advance round error:", error);
      res.status(500).json({ message: "Failed to advance round" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
