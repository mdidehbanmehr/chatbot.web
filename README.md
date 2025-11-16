# Epiminds Web

Minimal React + TypeScript chat client for the Epiminds FastAPI assistant.

## Prerequisites
- Node.js 18+
- FastAPI backend running locally at `http://localhost:8000`

## Setup
```bash
npm install
```

## Development
Start the FastAPI backend first, then run:
```bash
npm run dev
```
Visit `http://localhost:5173` to interact with the chatbot. Input is disabled while the assistant is responding. Errors show as a toast with a retry shortcut.

## Build
```bash
npm run build
```
The output lives in `dist/`. Preview the production build locally with `npm run preview`.

## Project structure
```
src/
  components/    # Presentational UI pieces (header, messages, input, toast)
  hooks/         # State management for chat & streaming
  services/      # API utilities for SSE/Fetch
  styles/        # Global styles shared across the app
  types/         # Shared TypeScript contracts
```
