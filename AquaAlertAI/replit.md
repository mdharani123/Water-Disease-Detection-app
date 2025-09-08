# NER Health Monitor

## Overview

NER Health Monitor is a comprehensive water-borne disease surveillance system designed for the Northeast Region. The application enables health workers to track disease outbreaks, monitor water quality, manage alerts, and access educational content. It features offline-first capabilities to ensure functionality in areas with limited connectivity, making it suitable for remote health monitoring scenarios.

The system provides real-time disease tracking, water quality testing management, alert systems for health emergencies, and multilingual educational resources. It's built as a full-stack web application with a focus on mobile responsiveness and offline synchronization.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side is built as a Single Page Application (SPA) using React with TypeScript. The application uses Wouter for lightweight client-side routing and TanStack Query for efficient data fetching and caching. The UI is constructed with shadcn/ui components built on top of Radix UI primitives, providing an accessible and consistent design system.

The application follows a component-based architecture with clear separation between pages, reusable UI components, and utility functions. State management is handled through React hooks and TanStack Query's built-in caching mechanisms, eliminating the need for complex global state management.

### Backend Architecture
The server is built with Express.js and TypeScript, providing RESTful API endpoints for all major operations. The backend follows a layered architecture with clear separation between routes, business logic (storage layer), and database interactions. The storage layer implements an interface pattern, making it easy to swap database implementations if needed.

The server includes comprehensive error handling, request logging, and validation using Zod schemas shared between client and server.

### Data Storage Solutions
The application uses PostgreSQL as the primary database, accessed through Drizzle ORM with the Neon serverless driver. The database schema is defined in TypeScript using Drizzle's schema definition, ensuring type safety across the entire stack.

The schema includes tables for users, health cases, water quality tests, alerts, and educational content. Relationships are properly defined with foreign key constraints, and the schema supports offline synchronization flags.

### Offline-First Capabilities
The application implements a robust offline-first architecture using localStorage for client-side data persistence. An offline manager handles queuing of operations when the device is offline, with automatic synchronization when connectivity is restored. The sync system includes conflict resolution and maintains data integrity.

### Responsive Design System
The UI is built with a mobile-first approach using Tailwind CSS for styling. The design system includes responsive navigation with both desktop sidebar and mobile bottom navigation. Components are designed to work seamlessly across different screen sizes with appropriate touch targets for mobile devices.

### Internationalization
The application includes a basic internationalization system supporting multiple languages, crucial for the diverse linguistic landscape of the Northeast Region. Language switching is implemented through React Context with persistent user preferences.

### Form Management and Validation
Form handling is implemented using React Hook Form with Zod validation schemas. This provides type-safe form validation with excellent developer experience and performance. Forms include proper error handling and user feedback.

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL database with connection pooling
- **Drizzle ORM**: Type-safe database ORM with migration support

### UI and Styling
- **Radix UI**: Headless UI components for accessibility and consistency
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Lucide Icons**: Icon library for consistent iconography

### Data Management
- **TanStack Query**: Server state management with caching and synchronization
- **React Hook Form**: Form management with validation
- **Zod**: Schema validation for type safety

### Development Tools
- **Vite**: Build tool and development server
- **TypeScript**: Type safety across the entire application
- **ESBuild**: Fast JavaScript bundler for production builds

### Utility Libraries
- **date-fns**: Date manipulation and formatting
- **class-variance-authority**: Dynamic class name generation
- **clsx**: Conditional className utility

The application is designed to be easily deployable on Replit with minimal configuration, using environment variables for database connections and other external service integrations.