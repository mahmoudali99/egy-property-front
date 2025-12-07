# Pharmacy Smart Dashboard

## Overview

A modern healthcare dashboard application built for pharmacy management, featuring an AI-powered customer support chatbot, real-time inventory tracking, and human-in-the-loop approval workflows. The system provides an omnichannel interface for managing customer orders, monitoring medicine stock levels, and facilitating pharmacist/doctor approvals for prescription requests.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- **Next.js 14 App Router** - Full-stack React framework with server-side rendering and API routes
- **React 18 with TypeScript** - Type-safe component development with modern React patterns
- **Design System**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS styling

**State Management**
- Component-level state with React hooks for UI interactions
- Local state management using useState/useReducer
- Static data imports from lib/static-data.ts
- No global state management library - all state is local to components

**Styling Approach**
- **Tailwind CSS** with custom design tokens following Material Design principles adapted for healthcare
- Healthcare-focused color palette (Medical Blue primary, success/warning/error states)
- Custom CSS variables for theme support (light/dark mode ready)
- Typography: Inter for UI, JetBrains Mono for monospace data (order IDs, quantities)
- Custom elevation system with `hover-elevate` and `active-elevate-2` utilities

**UI Component Strategy**
- Radix UI headless components for accessibility and keyboard navigation
- Custom variants using class-variance-authority (CVA)
- Reusable primitive components (Button, Card, Badge, Dialog, etc.)
- Consistent border radius system (lg: 9px, md: 6px, sm: 3px)

### Data Architecture

**Data Storage Strategy**
- **Static Data** - Application data organized in separate files in lib/data/
  - lib/data/customers.ts - Customer information and IDs
  - lib/data/messages.ts - Chat messages with getMessagesByCustomer helper
  - lib/data/medicines.ts - Medicine inventory data
  - lib/data/requests.ts - Approval requests
  - lib/data/stats.ts - Dashboard statistics helper function
- Client-side data management with no server-side API routes
- Request approval status managed via local React state (useState)
- Type definitions use simple TypeScript interfaces in shared/types.ts

**Type Definitions**
- **TypeScript Interfaces** - All types defined in shared/types.ts using simple TypeScript interfaces
- **Customer** - id, name, phone, orderStatus
- **Message** - id, customerId, content, sender, timestamp
- **Medicine** - id, name, category, quantity, price, status
- **Request** - id, orderId, customerName, customerId, medicineName, quantity, stockStatus, date, status

**Data Access Pattern**
- Dashboard: Imports static data and calculates stats client-side
- Chatbot: Imports customers and filters messages by customerId
- Inventory: Imports medicines and filters by category
- Requests: Imports initial requests, manages approval state locally with useState

### External Dependencies

**Type System**
- **TypeScript Interfaces** - Simple interface definitions in shared/types.ts
- No database ORM - pure TypeScript types for static data
- Clean type definitions without runtime dependencies

**UI Libraries**
- **Radix UI** - 20+ accessible component primitives (@radix-ui/react-*)
- **Lucide React** - Icon system for UI elements
- **date-fns** - Date formatting and manipulation
- **cmdk** - Command palette component
- **embla-carousel-react** - Carousel/slider functionality

**Form Handling**
- **React Hook Form** - Form state management with validation
- **@hookform/resolvers** - Validation resolver integration
- **Zod** - Runtime type validation via drizzle-zod integration

**Development Tools**
- **Replit-specific plugins** - Error modal, cartographer, dev banner for Replit environment
- **TSX** - TypeScript execution for development server
- **esbuild** - Fast bundling for production server code

**Design System Integration**
- Components configured for "new-york" style variant
- Path aliases: @/ for app directory, @shared/ for shared types, @assets/ for static files
- CSS variables system for theming with HSL color values
- No runtime CSS-in-JS - all styles compile to static CSS

## Recent Changes (October 2025)

### Frontend Authentication System (October 5, 2025)
- **Private Route System** - All pages are now protected and require authentication
- **Login Page** - Created /login page with username/password form
- **Auth Context** - Implemented AuthContext for managing authentication state
- **Protected Routes** - ProtectedRoute wrapper component guards all pages
- **Logout Functionality** - Logout button on dashboard clears auth state
- **Frontend-Only** - Authentication state stored in localStorage (no backend validation)
- **Result**: Simple, functional authentication system for the frontend application

### Simplified Type System (October 5, 2025)
- **Removed Drizzle ORM schema** - Replaced shared/schema.ts with simple TypeScript interfaces
- **Created shared/types.ts** - Clean interface definitions for Customer, Message, Medicine, Request
- **Updated all imports** - All data files and pages now import from @shared/types
- **No runtime dependencies** - Pure TypeScript types without database ORM overhead
- **Result**: Simpler, cleaner type system perfectly suited for static data application

### Migration to Styled-Components with SSR (October 5, 2025)
- **Removed Tailwind CSS completely** - Uninstalled tailwindcss, tailwind-merge, and class-variance-authority
- **Implemented styled-components with SSR support**:
  - Created StyledComponentsRegistry (lib/registry.tsx) for server-side rendering
  - Configured Next.js compiler to use styled-components (next.config.mjs)
  - Fixed Flash of Unstyled Content (FOUC) - styles now load immediately on page load
- **Converted all pages and components** to styled-components:
  - UI Components: Button, Card, Badge, Avatar, ScrollArea, Toast, Tooltip
  - Pages: Dashboard, Chatbot, Inventory, Requests - all fully converted to styled-components
  - Consistent, organized styling system across the entire application
- **Clean CSS architecture**:
  - CSS variables defined in globals.css for color tokens
  - Centralized theme in lib/theme.ts with healthcare-focused palette
  - No className-based utility classes - pure styled-components approach
- **Result**: Professional, maintainable styling system with no style flash on load

### Migration to Static Data Architecture (October 5, 2025)
- Removed all server-side API routes (app/api/* deleted)
- Created organized data structure in lib/data/ with separate files:
  - customers.ts - Customer information and customer IDs
  - messages.ts - Chat messages with getMessagesByCustomer helper
  - medicines.ts - Medicine inventory data
  - requests.ts - Approval requests
  - stats.ts - Dashboard statistics calculation
- Updated all pages to import data directly from their respective data files
- Converted requests page to use local state management (useState) for approval workflow
- Removed TanStack Query dependency for data fetching (now using direct imports)
- Removed server-side storage implementation (lib/storage.ts deleted)
- Simplified architecture: pure client-side application with static data
- All functionality preserved: dashboard stats, chatbot interface, inventory management, approval workflow

### Migration to Next.js 14
- Successfully migrated from React SPA (Vite + Wouter) to Next.js 14 App Router
- Converted all pages to Next.js App Router structure (app/page.tsx, app/chatbot/page.tsx, etc.)
- Updated configuration to ES modules (next.config.mjs)