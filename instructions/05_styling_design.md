# Phase 5: Styling and Design System

This phase establishes the visual aesthetic of the **Time Vault** desktop application. We will define an integrated system of variables, animations, and typography to create a high-quality dark-mode layout with smooth user interactions.

---

## 1. CSS Custom Properties (Variables)

Create `src/renderer/src/styles/variables.css` to define colors, typography, spacing, and transitions.

```css
:root {
  /* Dark space / vault theme palette */
  --color-bg-primary: #080c14;
  --color-bg-secondary: #0f1524;
  --color-bg-tertiary: #172036;
  --color-bg-card: rgba(23, 32, 54, 0.7);
  --color-bg-card-hover: rgba(28, 40, 68, 0.85);
  --color-bg-glass: rgba(255, 255, 255, 0.02);

  /* Accent Colors */
  --color-accent-primary: #6366f1; /* Indigo */
  --color-accent-primary-light: #818cf8;
  --color-accent-secondary: #8b5cf6; /* Violet */
  --color-accent-success: #10b981; /* Emerald */
  --color-accent-warning: #f59e0b; /* Amber */
  --color-accent-danger: #ef4444; /* Red */
  --color-accent-info: #3b82f6; /* Blue */

  /* Gradients */
  --gradient-primary: linear-gradient(135deg, #6366f1, #8b5cf6);
  --gradient-success: linear-gradient(135deg, #10b981, #059669);
  --gradient-danger: linear-gradient(135deg, #ef4444, #dc2626);
  --gradient-gold: linear-gradient(135deg, #f59e0b, #d97706);
  --gradient-glass: linear-gradient(135deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.01));

  /* Typography Colors */
  --color-text-primary: #f8fafc;
  --color-text-secondary: #94a3b8;
  --color-text-muted: #64748b;
  --color-text-accent: #818cf8;

  /* Borders */
  --color-border: rgba(255, 255, 255, 0.06);
  --color-border-hover: rgba(255, 255, 255, 0.12);
  --color-border-accent: rgba(99, 102, 241, 0.3);

  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.4);
  --shadow-lg: 0 8px 32px rgba(0, 0, 0, 0.5);
  --shadow-glow-primary: 0 0 20px rgba(99, 102, 241, 0.15);
  --shadow-glow-success: 0 0 20px rgba(16, 185, 129, 0.15);

  /* Layout Dimensions */
  --sidebar-width: 250px;
  --header-height: 60px;

  /* Spacing System */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-5: 1.25rem;
  --space-6: 1.5rem;
  --space-8: 2rem;

  /* Border Radii */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --radius-xl: 24px;
  --radius-full: 9999px;

  /* Animations & Transitions */
  --transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-base: 250ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-slow: 400ms cubic-bezier(0.4, 0, 0.2, 1);

  /* Typography Scale */
  --font-family: 'Inter', system-ui, -apple-system, sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', monospace;
}
```

---

## 2. Animation Keyframes

Create `src/renderer/src/styles/animations.css` to control transition physics.

```css
@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-4px);
  }
}

@keyframes pulseBorder {
  0%,
  100% {
    border-color: var(--color-border);
  }
  50% {
    border-color: var(--color-accent-primary);
  }
}

/* Entry Animation Classes */
.animate-fade {
  animation: fadeIn var(--transition-base) forwards;
}
.animate-slide-up {
  animation: slideUp var(--transition-base) forwards;
}
.animate-scale-in {
  animation: scaleIn var(--transition-base) forwards;
}
.animate-float {
  animation: float 3s ease-in-out infinite;
}

/* Stagger List Entries */
.stagger-1 {
  animation-delay: 0.05s;
}
.stagger-2 {
  animation-delay: 0.1s;
}
.stagger-3 {
  animation-delay: 0.15s;
}
```

---

## 3. Global Styling Setup

Create `src/renderer/src/styles/index.css`. This imports design variables, sets defaults, and defines structural helper classes.

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');
@import './variables.css';
@import './animations.css';

*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html,
body,
#root {
  height: 100%;
  width: 100%;
  overflow: hidden;
  background: var(--color-bg-primary);
  color: var(--color-text-primary);
  font-family: var(--font-family);
  -webkit-font-smoothing: antialiased;
}

/* custom scrollbars */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: var(--color-border);
  border-radius: var(--radius-full);
}
::-webkit-scrollbar-thumb:hover {
  background: var(--color-border-hover);
}

/* Glassmorphism Panel Container */
.glass-panel {
  background: var(--color-bg-glass);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid var(--color-border);
}

/* Form inputs & interactive controls */
.input-field {
  width: 100%;
  background: var(--color-bg-secondary);
  border: 1px solid var(--color-border);
  color: var(--color-text-primary);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  font-family: var(--font-family);
  font-size: var(--font-size-sm);
  transition: border-color var(--transition-fast);
  outline: none;
}
.input-field:focus {
  border-color: var(--color-accent-primary-light);
}

/* Utility layout styles */
.flex-center {
  display: flex;
  align-items: center;
  justify-content: center;
}
```

---

## 4. Inject into Frontend Entrypoint

Replace the imports in `src/renderer/src/main.tsx` to link our design system stylesheets.

```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/index.css'

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
```

Remove `src/renderer/src/App.css` if it exists in the template.
