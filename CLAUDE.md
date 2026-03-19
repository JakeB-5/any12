# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Run Commands

```bash
npm run build          # TypeScript compilation (tsc)
npm run dev -- <cmd>   # Run with ts-node (e.g., npm run dev -- crypto)
npm run lint           # Type check without emitting (tsc --noEmit)
node dist/index.js     # Run compiled CLI
```

## Architecture

TypeScript CLI tool using Commander.js with subcommand pattern. Each command is a separate module that exports a `register*Command(program)` function wired up in `src/index.ts`.

**Data flow**: Command → Axios HTTP call to free public API → Format response → Render with chalk/cli-table3

Three data sources, each with different auth requirements:
- **CoinGecko** (`crypto`): No auth needed
- **REST Countries** (`countries`): No auth needed
- **OpenWeatherMap** (`weather`): Requires `OPENWEATHER_API_KEY` env var

Shared formatting utilities in `src/utils/format.ts` (header, label, number formatting, sparklines, color-coded percentages).

## Key Conventions

- chalk v4 (CommonJS) and ora v5 (CommonJS) are used for Node.js compatibility — do not upgrade to ESM-only versions
- All commands use ora spinners during API calls and handle errors gracefully without crashing
- Commander program instance is passed into each command's register function — commands are not aware of each other
