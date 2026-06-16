import React, { useEffect, useState } from 'react'
import { useAppStore } from '../stores/appStore'
import { useUiStore } from '../stores/uiStore'
import { translations } from '../utils/translations'

export const AppsPage: React.FC = () => {
  const { apps, fetchApps, addApp, removeApp, updateApp } = useAppStore()
  const { language } = useUiStore()
  const t = translations[language]

  const [installedApps, setInstalledApps] = useState<{ name: string; processName: string; path: string; icon?: string }[]>([])
  const [isScanning, setIsScanning] = useState(false)
  const [processSearch, setProcessSearch] = useState('')

  useEffect(() => {
    fetchApps()

    if (window.api.on) {
      window.api.on('apps:installedUpdated', (freshList: any[]) => {
        setInstalledApps(freshList || [])
        setIsScanning(false)
      })
    }
    return () => {
      if (window.api.removeListener) {
        window.api.removeListener('apps:installedUpdated')
      }
    }
  }, [])

  useEffect(() => {
    handleScan()
  }, [apps])

  const handleScan = async () => {
    setIsScanning(true)
    try {
      const list = await window.api.apps.getInstalled()
      setInstalledApps(list || [])
    } catch (err) {
      console.error('Failed to scan installed apps:', err)
      setIsScanning(false)
    }
  }

  // Filter and de-duplicate installed apps
  const excluded = [
    'system', 'idle', 'svchost', 'explorer', 'lsass', 'csrss', 'wininit', 'services', 
    'smss', 'spoolsv', 'taskhostw', 'conhost', 'cmd', 'powershell', 'electron', 
    'time-vault', 'antigravity', 'node', 'drizzle', 'registry', 'dllhost', 'runtimebroker',
    'taskmgr', 'applicationframehost', 'searchhost', 'shellexperiencehost', 'ctfmon',
    'fontdrvhost', 'sihost', 'smartscreen', 'securityhealthservice', 'uninstall', 'helper'
  ]

  const monitoredNames = new Set(apps.map(a => a.processName.toLowerCase()))

  // Group by processName (standardized lowercase) to avoid duplicate shortcuts
  const uniqueAppsMap = new Map<string, { name: string; processName: string; path: string; icon?: string }>()
  for (const appItem of installedApps) {
    const procNameLower = appItem.processName.toLowerCase()
    const baseName = procNameLower.replace('.exe', '')
    if (
      !excluded.includes(baseName) && 
      !monitoredNames.has(procNameLower) && 
      !baseName.startsWith('vc_redist') && 
      baseName.trim().length > 0 &&
      !baseName.includes('uninstall')
    ) {
      // Keep the item, if already added, prefer the shorter name or first found
      if (!uniqueAppsMap.has(procNameLower)) {
        uniqueAppsMap.set(procNameLower, appItem)
      }
    }
  }

  const filteredApps = Array.from(uniqueAppsMap.values())
    .filter(appItem => 
      appItem.name.toLowerCase().includes(processSearch.toLowerCase()) ||
      appItem.processName.toLowerCase().includes(processSearch.toLowerCase())
    )
    .sort((a, b) => a.name.localeCompare(b.name))

  return (
    <div className="animate-fade" style={{ display: 'flex', gap: 'var(--space-6)', flexDirection: 'row', flexWrap: 'nowrap', alignItems: 'stretch', height: 'calc(100vh - 120px)' }}>
      {/* Left Column: Installed Applications (Main Area) */}
      <div className="glass-panel" style={{ flex: 1, padding: 'var(--space-5)', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', height: '100%', overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: 'var(--font-size-base)', fontWeight: 600 }}>🔍 {t.runningAppsTitle}</h3>
          <button
            type="button"
            onClick={handleScan}
            disabled={isScanning}
            className="btn btn-ghost"
            style={{ padding: 'var(--space-1) var(--space-2)', fontSize: 'var(--font-size-xs)' }}
          >
            {isScanning ? t.scanningProcs : `🔄 ${language === 'en' ? 'Refresh' : 'Tải lại'}`}
          </button>
        </div>

        <input
          type="text"
          className="input-field"
          style={{ width: '100%' }}
          placeholder={t.searchProcsPlaceholder}
          value={processSearch}
          onChange={e => setProcessSearch(e.target.value)}
        />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 'var(--space-4)', overflowY: 'auto', flex: 1, paddingRight: 'var(--space-1)' }}>
          {filteredApps.length === 0 ? (
            <p style={{ gridColumn: '1 / -1', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)', textAlign: 'center', marginTop: 'var(--space-4)' }}>
              {t.noActiveApps}
            </p>
          ) : (
            filteredApps.map(appItem => (
              <div key={appItem.processName} className="process-row" style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: 'var(--space-4)',
                background: 'var(--color-bg-secondary)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--color-border)',
                transition: 'all var(--transition-fast)',
                gap: 'var(--space-3)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                  {appItem.icon && (
                    <img src={appItem.icon} alt="" style={{ width: '32px', height: '32px', borderRadius: 'var(--radius-sm)', objectFit: 'contain', flexShrink: 0 }} />
                  )}
                  <div style={{ minWidth: 0 }}>
                    <h4 style={{ margin: 0, fontSize: 'var(--font-size-sm)', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={appItem.name}>
                      {appItem.name}
                    </h4>
                    <code style={{ fontSize: '10px', color: 'var(--color-text-muted)', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{appItem.processName}</code>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => addApp(appItem.name, appItem.processName, { pointsPerMinute: 1, iconPath: appItem.icon })}
                  className="btn btn-ghost"
                  style={{
                    width: '100%',
                    padding: 'var(--space-2)',
                    fontSize: 'var(--font-size-xs)',
                    color: 'var(--color-accent-primary-light)',
                    border: '1px solid var(--color-border)'
                  }}
                >
                  + {t.quickTrack}
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Right Column: Monitored Targets (Side Area) */}
      <div className="glass-panel" style={{ flex: '0 0 280px', padding: 'var(--space-5)', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', height: '100%', overflow: 'hidden' }}>
        <h3 style={{ fontSize: 'var(--font-size-base)', fontWeight: 600 }}>🛡️ {language === 'en' ? 'Monitored' : 'Giám sát'} ({apps.length})</h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', overflowY: 'auto', flex: 1, paddingRight: 'var(--space-1)' }}>
          {apps.length === 0 ? (
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)', textAlign: 'center', marginTop: 'var(--space-4)' }}>
              {language === 'en' ? 'No tracked apps yet. Click + Track on the left to start.' : 'Chưa có ứng dụng được giám sát.'}
            </p>
          ) : (
            apps.map(app => (
              <div key={app.id} className="process-row" style={{
                display: 'flex',
                flexDirection: 'column',
                padding: 'var(--space-3)',
                background: 'var(--color-bg-secondary)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                gap: 'var(--space-2)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', minWidth: 0 }}>
                    {app.iconPath && (
                      <img src={app.iconPath} alt="" style={{ width: '28px', height: '28px', borderRadius: 'var(--radius-sm)', objectFit: 'contain', flexShrink: 0 }} />
                    )}
                    <div style={{ minWidth: 0 }}>
                      <h4 style={{ margin: 0, fontSize: 'var(--font-size-sm)', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{app.name}</h4>
                      <code style={{ fontSize: '10px', color: 'var(--color-text-muted)', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{app.processName}</code>
                    </div>
                  </div>
                  <button onClick={() => removeApp(app.id)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1rem', color: 'var(--color-text-muted)', padding: 'var(--space-1)' }}>✕</button>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 'var(--font-size-xs)', borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-2)', marginTop: '2px' }}>
                  <span style={{ color: 'var(--color-text-muted)' }}>{app.pointsPerMinute} {t.ptsPerMin}</span>
                  <button
                    onClick={() => updateApp(app.id, { isTracked: app.isTracked === 1 ? 0 : 1 })}
                    className="btn btn-ghost"
                    style={{ padding: '2px 8px', fontSize: '10px' }}
                  >
                    {app.isTracked === 1 ? t.pauseTracking : t.resumeTracking}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
