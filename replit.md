# ProductiveDash - Productivity Dashboard

## Overview

ProductiveDash is a comprehensive front-end productivity application built with React that combines four essential productivity tools: task management, note-taking, Pomodoro focus timer, and habit tracking. The application is designed as a single-user dashboard with all data persisted in the browser's localStorage, providing a seamless offline experience.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized production builds
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: Local component state with React hooks and Context API
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Data Persistence**: Browser localStorage for all application data

### Backend Architecture
- **Server Framework**: Express.js (configured but minimal usage for this front-end focused app)
- **Database**: Configured for PostgreSQL with Drizzle ORM but not actively used
- **Storage**: In-memory storage implementation as fallback

## Key Components

### Core Modules
1. **Dashboard** (`/`) - Overview of productivity metrics and quick navigation
2. **Task Manager** (`/tasks`) - Create, manage, and track tasks with priorities and due dates
3. **Notes App** (`/notes`) - Create and organize notes with tagging and search functionality
4. **Focus Timer** (`/timer`) - Pomodoro timer with customizable focus and break durations
5. **Habit Tracker** (`/habits`) - Track daily and weekly habits with visual progress indicators

### UI Components
- **Layout System**: Responsive sidebar navigation with mobile support
- **Theme Support**: Light/dark mode toggle with persistent preference
- **Component Library**: Extensive use of Radix UI primitives via shadcn/ui
- **Form Handling**: React Hook Form with Zod validation
- **Notifications**: Toast notifications for user feedback

### State Management
- **Context Providers**: 
  - `ThemeContext` for theme management
  - `StatsContext` for dashboard statistics
- **Local Storage Hooks**: Custom `useLocalStorage` hook for data persistence
- **Custom Hooks**: 
  - `useTimer` for Pomodoro functionality
  - `useStats` for calculating dashboard metrics
  - `useIsMobile` for responsive behavior

## Data Flow

### Data Storage
All application data is stored in browser localStorage with the following keys:
- `tasks` - Array of task objects
- `notes` - Array of note objects  
- `habits` - Array of habit definitions
- `habitCompletions` - Array of habit completion records
- `pomodoroSessions` - Array of completed focus/break sessions
- `theme` - Current theme preference
- `focusDuration` / `breakDuration` - Timer preferences

### Data Types
- **Tasks**: Include title, description, due date, priority, status, and timestamps
- **Notes**: Include title, content, tags, favorite status, and timestamps
- **Habits**: Include title, frequency (daily/weekly), color, and creation date
- **Pomodoro Sessions**: Include type, duration, completion status, and timestamps

### State Updates
- Data updates trigger immediate localStorage synchronization
- Dashboard statistics recalculate automatically when underlying data changes
- Context providers ensure UI updates across components when shared state changes

## External Dependencies

### Core Dependencies
- **React Ecosystem**: React, React DOM, React Query for future API integration
- **Routing**: Wouter for lightweight routing
- **UI Library**: Comprehensive Radix UI component set via shadcn/ui
- **Styling**: Tailwind CSS with PostCSS
- **Form Management**: React Hook Form with Hookform Resolvers
- **Validation**: Zod for schema validation
- **Date Handling**: date-fns for date formatting and calculations
- **Utilities**: clsx and class-variance-authority for conditional styling

### Development Dependencies
- **TypeScript**: Full TypeScript support with strict configuration
- **Vite**: Fast development server and build tool
- **ESBuild**: Fast JavaScript bundling for production
- **Replit Integration**: Development tooling for Replit environment

## Deployment Strategy

### Development Environment
- **Local Development**: `npm run dev` runs Vite dev server with hot module replacement
- **Type Checking**: `npm run check` for TypeScript validation
- **Database Management**: `npm run db:push` for schema updates (when database is used)

### Production Build
- **Frontend Build**: Vite builds optimized React application to `dist/public`
- **Backend Build**: ESBuild bundles Express server to `dist/index.js`
- **Static Assets**: All frontend assets served from built directory
- **Environment**: Node.js production server serves both API and static files

### Architecture Decisions

**Problem**: Need for offline-first productivity tools
**Solution**: localStorage-based persistence with React state management
**Rationale**: Eliminates server dependencies, provides instant responsiveness, and ensures data availability offline

**Problem**: Complex UI requirements with consistent design
**Solution**: shadcn/ui component library built on Radix UI primitives
**Rationale**: Provides accessible, customizable components with excellent TypeScript support and consistent design system

**Problem**: Mobile responsiveness for productivity dashboard
**Solution**: Tailwind CSS with mobile-first approach and responsive sidebar
**Rationale**: Ensures usability across devices while maintaining desktop-focused productivity features

**Problem**: Type safety across complex data structures
**Solution**: TypeScript with Zod validation schemas
**Rationale**: Prevents runtime errors, improves developer experience, and ensures data integrity in localStorage