# Simulador Empresarial - Business Simulation Game

## Overview

This is a turn-based business simulation game built with a full-stack TypeScript architecture. Players manage a manufacturing company over 10 rounds, making strategic decisions about material procurement, employee hiring, production planning, and factory upgrades. The game features a comprehensive cost calculation system, inventory management, and real-time business health monitoring.

The application simulates realistic business scenarios including supplier negotiations, transportation logistics, production scheduling, and market dynamics. Players start with an initial budget and must make profitable decisions to grow their company while avoiding bankruptcy.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components built on Radix UI primitives with Tailwind CSS styling
- **State Management**: TanStack Query for server state management and React hooks for local state
- **Routing**: Wouter for lightweight client-side routing
- **Styling**: Tailwind CSS with CSS custom properties for theming, neutral base color scheme
- **Form Handling**: React Hook Form with Zod validation through @hookform/resolvers

### Backend Architecture
- **Runtime**: Node.js with Express.js server framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints with structured JSON responses
- **Storage**: In-memory storage implementation with interface-based design for easy database migration
- **Development**: Hot module replacement via Vite middleware integration
- **Session Management**: Session-based game state persistence using session IDs

### Database Design
- **ORM**: Drizzle ORM configured for PostgreSQL with Neon Database serverless adapter
- **Schema**: Comprehensive game entities including game states, materials, suppliers, products, transport options, and transactions
- **Data Types**: Decimal precision for monetary values, JSONB for complex data structures, timestamps for audit trails
- **Migrations**: Drizzle Kit for schema migrations and database management

### Key Game Entities
- **Game States**: Player progress, money, rounds, factory level, inventory, employees, and company health
- **Materials**: Base materials (iron, wood, plastic) with pricing and units
- **Suppliers**: Different supplier tiers with quality ratings, delivery times, and price multipliers
- **Products**: Manufacturing recipes with material requirements, labor costs, and selling prices
- **Transport Options**: Various shipping methods with cost and delivery time trade-offs

### Business Logic Architecture
- **Game Mechanics**: Turn-based progression with 10-round limit and win/lose conditions
- **Cost Calculations**: Dynamic pricing based on supplier selection, quantity discounts, and transport costs
- **Inventory System**: Real-time tracking of material quantities and automated consumption during production
- **Employee Management**: Different employee types with hiring costs and productivity benefits
- **Factory Upgrades**: Progressive improvement system affecting production capacity and efficiency

### Data Flow
- **Client-Server**: RESTful API communication with structured error handling
- **State Synchronization**: TanStack Query for optimistic updates and cache invalidation
- **Real-time Updates**: Immediate UI feedback with server-side validation
- **Transaction Logging**: Complete audit trail of all game actions and decisions

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL database connection
- **drizzle-orm**: Type-safe ORM with PostgreSQL dialect
- **express**: Web server framework with middleware support
- **react**: UI library with hooks and context
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Minimal client-side routing

### UI Component Libraries
- **@radix-ui/react-***: Accessible UI primitives (dialogs, forms, navigation, etc.)
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **lucide-react**: Icon library

### Development Tools
- **vite**: Build tool and development server
- **typescript**: Type checking and compilation
- **@replit/vite-plugin-***: Replit-specific development enhancements
- **drizzle-kit**: Database schema management and migrations

### Form and Validation
- **react-hook-form**: Form state management and validation
- **@hookform/resolvers**: Validation resolver integration
- **zod**: Runtime type validation and schema definition
- **drizzle-zod**: Automatic Zod schema generation from Drizzle schemas

### Styling and Theming
- **tailwind-merge**: Tailwind class merging utility
- **clsx**: Conditional class name utility
- **autoprefixer**: CSS vendor prefix automation