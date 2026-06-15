# Phase 1: Project Scaffolding & Configuration

This guide covers the initial setup of the **Time Vault** desktop application. Follow these instructions exactly to scaffold the project, install dependencies, and configure the bundlers and compilers.

---

## 1. Project Initialization

Run the following commands in the workspace root (`c:\Users\phucl\OneDrive\Desktop\phuc\Projects\time-vault`):

```bash
# Initialize the electron-vite project with React and TypeScript templates
npx -y create-electron@latest ./ --template react-ts

# Install the base dependencies
npm install
```

When running `create-electron`, if prompted, confirm using React and TypeScript. Since we use the `--template react-ts` flag, it should configure it automatically.

---

## 2. Additional Dependencies

Install the database, state management, and utility libraries required for Time Vault:

```bash
# Production dependencies
npm install better-sqlite3 drizzle-orm zustand uuid date-fns

# Development dependencies
npm install -D drizzle-kit @types/better-sqlite3 @types/uuid
```

---

## 3. Configuration Files

Replace or create the following configuration files in the root of the project.

### 3.1. `electron.vite.config.ts`

Replace the content of `electron.vite.config.ts` with the following configuration. This ensures `better-sqlite3` (a native Node module) is treated as an external dependency so that Vite does not try to bundle it for the renderer.

```typescript
import { resolve } from 'path'
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    build: {
      rollupOptions: {
        external: ['better-sqlite3']
      }
    }
  },
  preload: {
    plugins: [externalizeDepsPlugin()]
  },
  renderer: {
    resolve: {
      alias: {
        '@': resolve('src/renderer/src')
      }
    },
    plugins: [react()]
  }
})
```

### 3.2. `drizzle.config.ts`

Create `drizzle.config.ts` in the root directory:

```typescript
import type { Config } from 'drizzle-kit'

export default {
  schema: './src/main/database/schema.ts',
  out: './src/main/database/migrations',
  dialect: 'sqlite'
} satisfies Config
```

---

## 4. File and Directory Structure Checklist

Verify or create the following directory structure inside the `src/` folder:

```
src/
├── main/
│   ├── database/
│   │   ├── migrations/
│   │   ├── connection.ts
│   │   ├── schema.ts
│   │   └── seed.ts
│   ├── ipc/
│   │   ├── apps.ipc.ts
│   │   ├── points.ipc.ts
│   │   ├── settings.ipc.ts
│   │   ├── tasks.ipc.ts
│   │   └── usage.ipc.ts
│   ├── services/
│   │   ├── blocker.service.ts
│   │   ├── monitor.service.ts
│   │   ├── points.service.ts
│   │   ├── task.service.ts
│   │   └── usage.service.ts
│   ├── utils/
│   │   ├── constants.ts
│   │   └── processes.ts
│   └── index.ts
├── preload/
│   └── index.ts
└── renderer/
    ├── index.html
    └── src/
        ├── App.tsx
        ├── main.tsx
        ├── components/
        │   ├── common/
        │   ├── layout/
        │   ├── tasks/
        │   ├── apps/
        │   └── dashboard/
        ├── hooks/
        ├── pages/
        ├── stores/
        ├── styles/
        │   ├── index.css
        │   ├── variables.css
        │   └── animations.css
        ├── types/
        └── utils/
```

---

## 5. Verification

Run the following command to make sure the scaffolded template starts correctly:

```bash
npm run dev
```

If the window opens without errors, proceed to **Phase 2: Database Layer**.
