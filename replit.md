# MedChart - Replit Agent Guide

## Overview

MedChart is a mobile-first Electronic Patient Record (EPR) application built with React Native/Expo. It allows healthcare workers to manage patient records including demographics, vital signs, clinical notes, and medications. The app features biometric authentication (Face ID/Fingerprint), a dashboard with analog clock and personal notes, and full CRUD operations for patient data.

The app currently stores patient data locally using AsyncStorage, with a backend Express server scaffolded but mostly unused. The Drizzle ORM schema and PostgreSQL configuration are set up but the app primarily operates as a local-first mobile application.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend (React Native / Expo)

- **Framework**: Expo SDK 54 with React Native 0.81, using the new architecture
- **Routing**: expo-router v6 with file-based routing. Tab navigation lives in `app/(tabs)/` with three tabs: Dashboard, Patients list, and Register (add patient). Patient detail and modal screens (add vital, add note, add med) are in `app/patient/`
- **State Management**: React Query (`@tanstack/react-query`) is configured via `lib/query-client.ts` with API helpers, but current data operations go through AsyncStorage directly via `lib/patient-data.ts`
- **Data Storage**: All patient data (patients, vitals, notes, medications) is stored locally in AsyncStorage. The `lib/patient-data.ts` module defines all interfaces and CRUD functions. Demo data is seeded on first launch via `seedDemoData()`
- **Authentication**: Biometric auth (Face ID / Fingerprint) via `expo-local-authentication`, managed through `contexts/AuthContext.tsx`. A `LockScreen` component gates access. On web, authentication is auto-bypassed
- **Fonts**: Inter font family (400, 500, 600, 700 weights) loaded via `@expo-google-fonts/inter`
- **UI Libraries**: expo-haptics for tactile feedback, expo-linear-gradient for gradients, expo-blur for blur effects, expo-glass-effect for liquid glass (iOS 26+), react-native-reanimated for animations, react-native-gesture-handler, react-native-keyboard-controller
- **Styling**: Pure React Native StyleSheet (no CSS-in-JS library). Color palette defined in `constants/colors.ts` with a teal/navy medical theme

### Backend (Express)

- **Server**: Express v5 running on port 5000, defined in `server/index.ts`
- **Routes**: `server/routes.ts` — currently has no application routes, just creates an HTTP server. All routes should be prefixed with `/api`
- **Storage**: `server/storage.ts` provides an in-memory storage implementation (`MemStorage`) with a user CRUD interface. This is a placeholder pattern — the actual patient data is handled client-side
- **CORS**: Configured to allow Replit domains and localhost origins for Expo web development
- **Static serving**: In production, serves static web build from `dist/` directory. In development, serves a landing page template
- **Build**: Server is bundled with esbuild to `server_dist/` for production

### Database Schema (Drizzle + PostgreSQL)

- **Schema file**: `shared/schema.ts` — currently only defines a `users` table with id, username, and password fields
- **ORM**: Drizzle ORM with drizzle-zod for validation schema generation
- **Config**: `drizzle.config.ts` points to PostgreSQL via `DATABASE_URL` env var
- **Migration**: Use `npm run db:push` to push schema changes
- **Current state**: The schema is minimal. Patient data models exist only as TypeScript interfaces in `lib/patient-data.ts` and are not yet in the database

### Key Patterns

- **Path aliases**: `@/*` maps to project root, `@shared/*` maps to `./shared/*` (configured in tsconfig.json)
- **Error handling**: Custom `ErrorBoundary` class component wraps the app, with an `ErrorFallback` UI that shows error details and restart options
- **Platform checks**: Code frequently checks `Platform.OS` to handle web vs native differences (haptics disabled on web, different scroll views, etc.)
- **Tab layout**: Supports both native tabs (via expo-router unstable-native-tabs with SF Symbols on iOS 26+) and classic tabs with custom styling

## External Dependencies

### Core Services
- **PostgreSQL**: Connected via `DATABASE_URL` environment variable. Used by Drizzle ORM but not yet actively used for patient data
- **AsyncStorage**: `@react-native-async-storage/async-storage` — primary data persistence layer for all patient records

### Expo Modules
- `expo-local-authentication` — biometric auth
- `expo-image-picker` — image selection (available but usage not shown in provided files)
- `expo-location` — location services (available)
- `expo-crypto` — cryptographic operations
- `expo-haptics` — tactile feedback on native platforms

### Build & Dev Tools
- **Metro**: Bundler for React Native
- **esbuild**: Server-side bundling for production
- **drizzle-kit**: Database migration tooling
- **tsx**: TypeScript execution for development server
- **patch-package**: Applied via postinstall script

### NPM Scripts
- `npm run expo:dev` — Start Expo dev server (configured for Replit)
- `npm run server:dev` — Start Express backend in dev mode
- `npm run db:push` — Push Drizzle schema to PostgreSQL
- `npm run expo:static:build` — Build static web export
- `npm run server:prod` — Run production server