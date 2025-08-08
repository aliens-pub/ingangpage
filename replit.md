# 강의 공유 플랫폼

## Overview

This is a Korean online lecture sharing platform built with a modern glassmorphism design. The application allows users to share online course accounts in real-time through a dark-themed interface with glass-like visual effects. The platform is designed as a full-stack web application using React for the frontend and Express.js for the backend.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript and Vite for fast development and building
- **UI Library**: Radix UI primitives with shadcn/ui component system for accessible, customizable components
- **Styling**: Tailwind CSS with custom glassmorphism design variables and dark theme support
- **State Management**: TanStack Query (React Query) for server state management and API caching
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod schema validation for type-safe form handling

The frontend follows a component-based architecture with clear separation between UI components, pages, and business logic. The glassmorphism design is achieved through custom CSS variables and Tailwind utility classes.

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Pattern**: RESTful API design with CRUD operations for lecture groups
- **Data Storage**: In-memory storage with interface-based design for easy database migration
- **Validation**: Zod schemas shared between frontend and backend for consistent data validation
- **Development**: Vite integration for hot module replacement in development mode

The backend uses a layered architecture with route handlers, storage abstraction, and shared schemas. The storage layer implements an interface pattern, making it easy to swap from in-memory storage to a database later.

### Data Storage Solutions
- **Current Implementation**: In-memory storage using JavaScript Maps for development and testing
- **Database Ready**: Drizzle ORM configured for PostgreSQL with migration support
- **Schema Management**: Shared TypeScript types between frontend and backend using Drizzle schemas

The application is configured to use PostgreSQL with Neon Database, but currently uses in-memory storage for simplicity. The database schema is defined using Drizzle ORM with proper TypeScript types.

### Authentication and Authorization
- **Current State**: No authentication system implemented
- **Session Management**: Basic session configuration present but not actively used
- **Security**: CORS and basic Express security middleware configured

The application currently operates without user authentication, focusing on the core lecture sharing functionality.

## External Dependencies

### Core Technologies
- **Database**: Neon Database (PostgreSQL) with Drizzle ORM
- **UI Components**: Radix UI primitives for accessible component foundations
- **Styling**: Tailwind CSS for utility-first styling approach
- **Validation**: Zod for schema validation and type safety
- **Build Tools**: Vite for fast development and optimized production builds

### Development Tools
- **Runtime**: tsx for TypeScript execution in development
- **Build System**: esbuild for fast server-side bundling
- **Package Manager**: npm with lockfile version 3

### UI Enhancement Libraries
- **Icons**: Lucide React for consistent iconography
- **Date Handling**: date-fns for date manipulation and formatting
- **Animations**: Framer Motion through Radix UI animations
- **Carousel**: Embla Carousel for content sliders

The application is designed to be easily deployable and scalable, with clear separation of concerns and modern development practices throughout the stack.