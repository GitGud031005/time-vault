import React from 'react'
import { Sidebar } from './Sidebar'
import { Header } from './Header'

export const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar />
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
        <Header />
        <main
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: 'var(--space-6)',
            background: 'radial-gradient(circle at 80% 20%, rgba(99, 102, 241, 0.04) 0%, transparent 50%), radial-gradient(circle at 10% 80%, rgba(139, 92, 246, 0.03) 0%, transparent 50%), var(--color-bg-primary)',
            position: 'relative'
          }}
        >
          {children}
        </main>
      </div>
    </div>
  )
}
