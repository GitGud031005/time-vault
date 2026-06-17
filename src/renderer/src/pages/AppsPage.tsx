import React, { useEffect, useState } from 'react'
import { useAppStore } from '../stores/appStore'
import { useUiStore } from '../stores/uiStore'
import { usePointsStore } from '../stores/pointsStore'
import { translations } from '../utils/translations'

const SearchIcon = ({ size = 18, color = 'var(--color-accent-primary)' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
)

const RefreshCwIcon = ({ size = 12, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <polyline points="23 4 23 10 17 10" />
    <polyline points="1 20 1 14 7 14" />
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
  </svg>
)

const ShieldIcon = ({ size = 18, color = 'var(--color-accent-primary)' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
)

const AlertTriangleIcon = ({ size = 18, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
)

const CoinsIcon = ({ size = 18, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <circle cx="8" cy="8" r="6" />
    <circle cx="18" cy="18" r="4" />
    <path d="M12 18a6 6 0 0 0-6-6" />
  </svg>
)

const XCircleIcon = ({ size = 16, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <circle cx="12" cy="12" r="10" />
    <line x1="15" y1="9" x2="9" y2="15" />
    <line x1="9" y1="9" x2="15" y2="15" />
  </svg>
)

export const AppsPage: React.FC = () => {
  const { apps, fetchApps, addApp, removeApp } = useAppStore()
  const { language } = useUiStore()
  const { balance, fetchBalance } = usePointsStore()
  const t = translations[language]

  const [installedApps, setInstalledApps] = useState<
    { name: string; processName: string; path: string; icon?: string }[]
  >([])
  const [isScanning, setIsScanning] = useState(false)
  const [processSearch, setProcessSearch] = useState('')

  // Modal states
  const [pendingAddApp, setPendingAddApp] = useState<{
    name: string
    processName: string
    icon?: string
  } | null>(null)
  const [pendingRemoveApp, setPendingRemoveApp] = useState<any | null>(null)
  const [addAppCost, setAddAppCost] = useState<number>(1)

  useEffect(() => {
    fetchApps()
    fetchBalance()

    const handleInstalledUpdated = (freshList: any[]) => {
      setInstalledApps(freshList || [])
      setIsScanning(false)
    }

    if (window.api.on) {
      window.api.on('apps:installedUpdated', handleInstalledUpdated)
    }
    return () => {
      if (window.api.removeListener) {
        window.api.removeListener('apps:installedUpdated', handleInstalledUpdated)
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

  const handleConfirmAddApp = async () => {
    if (!pendingAddApp) return
    try {
      await addApp(pendingAddApp.name, pendingAddApp.processName, {
        pointsPerMinute: addAppCost,
        iconPath: pendingAddApp.icon
      })
      setPendingAddApp(null)
      fetchBalance()
    } catch (err) {
      console.error('Failed to add app:', err)
    }
  }

  const handleConfirmRemoveApp = async () => {
    if (!pendingRemoveApp) return
    try {
      await removeApp(pendingRemoveApp.id)
      setPendingRemoveApp(null)
      fetchBalance()
    } catch (err) {
      console.error('Failed to remove app:', err)
      alert(err instanceof Error ? err.message : String(err))
    }
  }

  // Filter and de-duplicate installed apps
  const excluded = [
    'system',
    'idle',
    'svchost',
    'explorer',
    'lsass',
    'csrss',
    'wininit',
    'services',
    'smss',
    'spoolsv',
    'taskhostw',
    'conhost',
    'cmd',
    'powershell',
    'electron',
    'time-vault',
    'antigravity',
    'node',
    'drizzle',
    'registry',
    'dllhost',
    'runtimebroker',
    'taskmgr',
    'applicationframehost',
    'searchhost',
    'shellexperiencehost',
    'ctfmon',
    'fontdrvhost',
    'sihost',
    'smartscreen',
    'securityhealthservice',
    'uninstall',
    'helper'
  ]

  const monitoredNames = new Set(apps.map((a) => a.processName.toLowerCase()))

  const uniqueAppsMap = new Map<
    string,
    { name: string; processName: string; path: string; icon?: string }
  >()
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
      if (!uniqueAppsMap.has(procNameLower)) {
        uniqueAppsMap.set(procNameLower, appItem)
      }
    }
  }

  const filteredApps = Array.from(uniqueAppsMap.values())
    .filter(
      (appItem) =>
        appItem.name.toLowerCase().includes(processSearch.toLowerCase()) ||
        appItem.processName.toLowerCase().includes(processSearch.toLowerCase())
    )
    .sort((a, b) => a.name.localeCompare(b.name))

  return (
    <div
      className="animate-fade"
      style={{
        display: 'flex',
        gap: 'var(--space-6)',
        flexDirection: 'row',
        flexWrap: 'nowrap',
        alignItems: 'stretch',
        height: 'calc(100vh - 120px)'
      }}
    >
      {/* Left Column: Installed Applications (Main Area) */}
      <div
        className="glass-card"
        style={{
          flex: 1,
          padding: 'var(--space-5)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-4)',
          height: '100%',
          overflow: 'hidden'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: 'var(--font-size-base)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <SearchIcon /> {t.runningAppsTitle}
          </h3>
          <button
            type="button"
            onClick={handleScan}
            disabled={isScanning}
            className="btn btn-ghost"
            style={{
              padding: '6px 12px',
              fontSize: 'var(--font-size-xs)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              borderRadius: 'var(--radius-sm)'
            }}
          >
            <RefreshCwIcon size={12} />
            {isScanning ? t.scanningProcs : (language === 'en' ? 'Refresh' : 'Tải lại')}
          </button>
        </div>

        <input
          type="text"
          className="input-field"
          style={{ width: '100%' }}
          placeholder={t.searchProcsPlaceholder}
          value={processSearch}
          onChange={(e) => setProcessSearch(e.target.value)}
        />

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
            gap: 'var(--space-4)',
            overflowY: 'auto',
            flex: 1,
            paddingRight: 'var(--space-1)'
          }}
        >
          {filteredApps.length === 0 ? (
            <p
              style={{
                gridColumn: '1 / -1',
                fontSize: 'var(--font-size-sm)',
                color: 'var(--color-text-muted)',
                textAlign: 'center',
                marginTop: 'var(--space-4)'
              }}
            >
              {t.noActiveApps}
            </p>
          ) : (
            filteredApps.map((appItem) => (
              <div
                key={appItem.processName}
                className="glass-card process-row"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: 'var(--space-4)',
                  gap: 'var(--space-3)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                  {appItem.icon && (
                    <img
                      src={appItem.icon}
                      alt=""
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: 'var(--radius-sm)',
                        objectFit: 'contain',
                        flexShrink: 0
                      }}
                    />
                  )}
                  <div style={{ minWidth: 0 }}>
                    <h4
                      style={{
                        margin: 0,
                        fontSize: 'var(--font-size-sm)',
                        fontWeight: 600,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                      title={appItem.name}
                    >
                      {appItem.name}
                    </h4>
                    <code
                      style={{
                        fontSize: '10px',
                        color: 'var(--color-text-muted)',
                        display: 'block',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                    >
                      {appItem.processName}
                    </code>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setAddAppCost(1)
                    setPendingAddApp({
                      name: appItem.name,
                      processName: appItem.processName,
                      icon: appItem.icon
                    })
                  }}
                  className="btn btn-primary"
                  style={{
                    width: '100%',
                    padding: 'var(--space-2)',
                    fontSize: 'var(--font-size-xs)'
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
      <div
        className="glass-card"
        style={{
          flex: '0 0 280px',
          padding: 'var(--space-5)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-4)',
          height: '100%',
          overflow: 'hidden'
        }}
      >
        <h3 style={{ fontSize: 'var(--font-size-base)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldIcon /> {language === 'en' ? 'Monitored' : 'Giám sát'} ({apps.length})
        </h3>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-3)',
            overflowY: 'auto',
            flex: 1,
            paddingRight: 'var(--space-1)'
          }}
        >
          {apps.length === 0 ? (
            <p
              style={{
                fontSize: 'var(--font-size-sm)',
                color: 'var(--color-text-muted)',
                textAlign: 'center',
                marginTop: 'var(--space-4)'
              }}
            >
              {language === 'en'
                ? 'No tracked apps yet. Click + Track on the left to start.'
                : 'Chưa có ứng dụng được giám sát.'}
            </p>
          ) : (
            apps.map((app) => (
              <div
                key={app.id}
                className="glass-card process-row"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  padding: 'var(--space-3)',
                  gap: 'var(--space-2)'
                }}
              >
                <div
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--space-2)',
                      minWidth: 0
                    }}
                  >
                    {app.iconPath && (
                      <img
                        src={app.iconPath}
                        alt=""
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: 'var(--radius-sm)',
                          objectFit: 'contain',
                          flexShrink: 0
                        }}
                      />
                    )}
                    <div style={{ minWidth: 0 }}>
                      <h4
                        style={{
                          margin: 0,
                          fontSize: 'var(--font-size-sm)',
                          fontWeight: 600,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}
                      >
                        {app.name}
                      </h4>
                      <code
                        style={{
                          fontSize: '10px',
                          color: 'var(--color-text-muted)',
                          display: 'block',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}
                      >
                        {app.processName}
                      </code>
                    </div>
                  </div>
                  <button
                    onClick={() => setPendingRemoveApp(app)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '1.1rem',
                      color: 'var(--color-text-muted)',
                      padding: 'var(--space-1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'color var(--transition-fast)'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-accent-danger)'}
                    onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-text-muted)'}
                  >
                    ✕
                  </button>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: 'var(--font-size-xs)',
                    borderTop: '1px solid var(--color-border)',
                    paddingTop: 'var(--space-2)',
                    marginTop: '2px'
                  }}
                >
                  <span style={{ color: 'var(--color-text-muted)' }}>
                    {language === 'en' ? 'Cost:' : 'Phí:'}{' '}
                    <strong style={{ color: 'var(--color-text-primary)' }}>
                      {app.pointsPerMinute}
                    </strong>{' '}
                    {t.ptsPerMin}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Warning/Confirmation Modals */}
      {(pendingAddApp || pendingRemoveApp) && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.7)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}
        >
          {/* Add App Modal */}
          {pendingAddApp && (
            <div
              className="glass-card"
              style={{
                padding: 'var(--space-6)',
                maxWidth: '450px',
                width: '90%',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-4)',
                background: 'var(--color-bg-secondary)',
                animation: 'scaleIn var(--transition-fast)'
              }}
            >
              <h3
                style={{
                  fontSize: 'var(--font-size-lg)',
                  fontWeight: 700,
                  color: 'var(--color-accent-warning)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  margin: 0
                }}
              >
                <AlertTriangleIcon color="var(--color-accent-warning)" />
                {language === 'en' ? 'Confirm App Monitoring' : 'Xác Nhận Theo Dõi Ứng Dụng'}
              </h3>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-2)',
                  marginTop: 'var(--space-2)'
                }}
              >
                <label style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600 }}>
                  {language === 'en' ? 'Set Cost per Minute:' : 'Cấu hình phí mỗi phút:'}
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <input
                    type="number"
                    min={1}
                    value={addAppCost}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || 1
                      setAddAppCost(val < 1 ? 1 : val)
                    }}
                    className="input-field"
                    style={{
                      width: '85px',
                      padding: 'var(--space-2)',
                      textAlign: 'center'
                    }}
                  />
                  <span
                    style={{
                      fontSize: 'var(--font-size-sm)',
                      color: 'var(--color-text-secondary)'
                    }}
                  >
                    {t.ptsPerMin}
                  </span>
                </div>
              </div>

              <p
                style={{
                  fontSize: 'var(--font-size-sm)',
                  color: 'var(--color-text-secondary)',
                  lineHeight: '1.5',
                  marginTop: 'var(--space-1)'
                }}
              >
                {language === 'en'
                  ? `Monitoring "${pendingAddApp.name}" will consume points while it runs. Please be warned that removing this app in the future will require a removal tax equal to 100x its configured cost per minute: ${addAppCost * 100} points.`
                  : `Việc giám sát "${pendingAddApp.name}" sẽ tiêu tốn điểm khi ứng dụng này chạy. Lưu ý rằng việc gỡ bỏ ứng dụng này sau này sẽ yêu cầu thuế gỡ bỏ bằng 100 lần phí mỗi phút cấu hình: ${addAppCost * 100} điểm.`}
              </p>

              <div
                style={{
                  display: 'flex',
                  gap: 'var(--space-3)',
                  justifyContent: 'flex-end',
                  marginTop: 'var(--space-2)'
                }}
              >
                <button onClick={() => setPendingAddApp(null)} className="btn btn-ghost">
                  {language === 'en' ? 'Cancel' : 'Hủy bỏ'}
                </button>
                <button
                  onClick={handleConfirmAddApp}
                  className="btn btn-primary"
                  style={{
                    background: 'var(--gradient-primary)',
                    boxShadow: 'var(--shadow-glow-primary)'
                  }}
                >
                  {language === 'en' ? 'Proceed' : 'Tiếp tục'}
                </button>
              </div>
            </div>
          )}

          {/* Remove App Modal */}
          {pendingRemoveApp &&
            (() => {
              const tax = (pendingRemoveApp.pointsPerMinute || 1) * 100
              const hasEnough = balance >= tax
              const remaining = balance - tax

              return (
                <div
                  className="glass-card"
                  style={{
                    padding: 'var(--space-6)',
                    maxWidth: '450px',
                    width: '90%',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--space-4)',
                    border: '1px solid var(--color-accent-danger)',
                    background: 'var(--color-bg-secondary)',
                    animation: 'scaleIn var(--transition-fast)'
                  }}
                >
                  <h3
                    style={{
                      fontSize: 'var(--font-size-lg)',
                      fontWeight: 700,
                      color: 'var(--color-accent-danger)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      margin: 0
                    }}
                  >
                    <CoinsIcon color="var(--color-accent-danger)" />
                    {language === 'en' ? 'Remove Monitored App' : 'Gỡ Bỏ Ứng Dụng Giám Sát'}
                  </h3>

                  <p
                    style={{
                      fontSize: 'var(--font-size-sm)',
                      color: 'var(--color-text-secondary)',
                      lineHeight: '1.5'
                    }}
                  >
                    {language === 'en'
                      ? `Removing "${pendingRemoveApp.name}" from the monitored list requires paying a removal tax of 100x its cost per minute.`
                      : `Gỡ bỏ "${pendingRemoveApp.name}" khỏi danh sách giám sát yêu cầu thanh toán thuế gỡ bỏ bằng 100 lần phí mỗi phút.`}
                  </p>

                  <div
                    style={{
                      padding: 'var(--space-4)',
                      background: 'var(--color-bg-tertiary)',
                      borderRadius: 'var(--radius-md)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 'var(--space-2)',
                      fontSize: 'var(--font-size-sm)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>{language === 'en' ? 'Configured Cost:' : 'Phí đã cấu hình:'}</span>
                      <span style={{ fontWeight: 600 }}>
                        {pendingRemoveApp.pointsPerMinute} {t.ptsPerMin}
                      </span>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        borderBottom: '1px solid var(--color-border)',
                        paddingBottom: 'var(--space-2)'
                      }}
                    >
                      <span style={{ color: 'var(--color-accent-danger-light)', fontWeight: 500 }}>
                        {language === 'en' ? 'Removal Tax (x100):' : 'Thuế gỡ bỏ (x100):'}
                      </span>
                      <span style={{ color: 'var(--color-accent-danger-light)', fontWeight: 700 }}>
                        -{tax} {t.points}
                      </span>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        paddingTop: 'var(--space-1)'
                      }}
                    >
                      <span>{language === 'en' ? 'Your Balance:' : 'Số dư của bạn:'}</span>
                      <span style={{ fontWeight: 600 }}>
                        {balance} {t.points}
                      </span>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        color: hasEnough
                          ? 'var(--color-accent-success)'
                          : 'var(--color-accent-danger)'
                      }}
                    >
                      <span>{language === 'en' ? 'Remaining Balance:' : 'Số dư còn lại:'}</span>
                      <span style={{ fontWeight: 700 }}>
                        {remaining} {t.points}
                      </span>
                    </div>
                  </div>

                  {!hasEnough && (
                    <p
                      style={{
                        fontSize: 'var(--font-size-xs)',
                        color: 'var(--color-accent-danger)',
                        fontWeight: 500,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <XCircleIcon color="var(--color-accent-danger)" size={14} />
                      {language === 'en'
                        ? `Insufficient points. You need at least ${tax} points. Complete tasks or borrow points to proceed.`
                        : `Không đủ điểm. Bạn cần ít nhất ${tax} điểm. Hoàn thành nhiệm vụ hoặc vay điểm để tiếp tục.`}
                    </p>
                  )}

                  <div
                    style={{
                      display: 'flex',
                      gap: 'var(--space-3)',
                      justifyContent: 'flex-end',
                      marginTop: 'var(--space-2)'
                    }}
                  >
                    <button onClick={() => setPendingRemoveApp(null)} className="btn btn-ghost">
                      {language === 'en' ? 'Cancel' : 'Hủy bỏ'}
                    </button>
                    <button
                      onClick={handleConfirmRemoveApp}
                      disabled={!hasEnough}
                      className="btn btn-danger"
                      style={{
                        opacity: hasEnough ? 1 : 0.5,
                        cursor: hasEnough ? 'pointer' : 'not-allowed'
                      }}
                    >
                      {language === 'en' ? 'Confirm & Pay Tax' : 'Xác nhận & Trả thuế'}
                    </button>
                  </div>
                </div>
              )
            })()}
        </div>
      )}
    </div>
  )
}
