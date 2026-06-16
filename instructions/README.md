# Time Vault Development Instructions

Welcome to the building blocks for **Time Vault**! This directory contains step-by-step phases designed to instruct an engineering agent or developer on how to construct the Time Vault application from scratch.

---

## 📅 Phases Directory Map

Please complete the following phases in chronological order:

| Step        | Instruction File                                                                                                                   | Key Focus Area                                                               |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| **Phase 1** | [`01_setup.md`](file:///c:/Users/phucl/OneDrive/Desktop/phuc/Projects/time-vault/instructions/01_setup.md)                         | Project initialization, scaffolding, dependencies, and configuration.        |
| **Phase 2** | [`02_database.md`](file:///c:/Users/phucl/OneDrive/Desktop/phuc/Projects/time-vault/instructions/02_database.md)                   | Database creation, Drizzle schemas, connection management, and table setup.  |
| **Phase 3** | [`03_backend_services.md`](file:///c:/Users/phucl/OneDrive/Desktop/phuc/Projects/time-vault/instructions/03_backend_services.md)   | Business logic for tasks, points, Windows process detection, and monitoring. |
| **Phase 4** | [`04_ipc_bridge.md`](file:///c:/Users/phucl/OneDrive/Desktop/phuc/Projects/time-vault/instructions/04_ipc_bridge.md)               | Context bridges, preload files, and IPC main handlers.                       |
| **Phase 5** | [`05_styling_design.md`](file:///c:/Users/phucl/OneDrive/Desktop/phuc/Projects/time-vault/instructions/05_styling_design.md)       | Designing variables, global CSS styling, and visual layouts.                 |
| **Phase 6** | [`06_frontend_stores.md`](file:///c:/Users/phucl/OneDrive/Desktop/phuc/Projects/time-vault/instructions/06_frontend_stores.md)     | Client state engines via Zustand.                                            |
| **Phase 7** | [`07_frontend_ui.md`](file:///c:/Users/phucl/OneDrive/Desktop/phuc/Projects/time-vault/instructions/07_frontend_ui.md)             | Frameless windows, sidebar navigation, custom controls, and page routers.    |
| **Phase 8** | [`08_testing_packaging.md`](file:///c:/Users/phucl/OneDrive/Desktop/phuc/Projects/time-vault/instructions/08_testing_packaging.md) | Testing with Vitest, tray minimizes, and executable packaging.               |

---

## 🛠️ Requirements & Environment

- **OS**: Windows (needed for process monitoring utilities using PowerShell).
- **Runtime**: Node.js v18+.
- **Packaging Tools**: `electron-builder` requires an internet connection on the first build to grab binary resources.
