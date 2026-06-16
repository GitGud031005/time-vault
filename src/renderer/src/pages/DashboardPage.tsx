import React, { useEffect, useState } from 'react'
import { usePointsStore } from '../stores/pointsStore'
import { useTaskStore } from '../stores/taskStore'
import { useUiStore } from '../stores/uiStore'
import { translations } from '../utils/translations'
import { Loan } from '../types'

export const DashboardPage: React.FC = () => {
  const { balance, todayEarned, todaySpent, fetchTodaySummary, fetchBalance } = usePointsStore()
  const { tasks, fetchTasks } = useTaskStore()
  const { language } = useUiStore()
  const t = translations[language]

  // Loans states
  const [activeLoans, setActiveLoans] = useState<Loan[]>([])
  const [showGetLoanModal, setShowGetLoanModal] = useState(false)
  const [showRepayLoanModal, setShowRepayLoanModal] = useState<Loan | null>(null)
  const [loanRepayAmount, setLoanRepayAmount] = useState('')
  const [loanTakeAmount, setLoanTakeAmount] = useState(50)

  const fetchActiveLoans = async () => {
    try {
      const data = await window.api.loans.getActive()
      setActiveLoans(data)
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    fetchTodaySummary()
    fetchTasks({ status: 'pending' })
    fetchActiveLoans()

    // Listen for updates from interest accrual tick
    const handleLoansUpdate = () => {
      fetchActiveLoans()
      fetchTodaySummary()
      fetchBalance()
    }

    window.api.on('loans:updated', handleLoansUpdate)

    return () => {
      window.api.removeListener('loans:updated')
    }
  }, [])

  const handleTakeLoan = async () => {
    try {
      await window.api.loans.take(loanTakeAmount)
      setShowGetLoanModal(false)
      fetchActiveLoans()
      fetchTodaySummary()
      fetchBalance()
    } catch (err) {
      console.error(err)
    }
  }

  const handleRepayLoan = async () => {
    if (!showRepayLoanModal) return
    const amt = parseInt(loanRepayAmount)
    if (isNaN(amt) || amt <= 0) return

    try {
      await window.api.loans.repay(showRepayLoanModal.id, amt)
      setShowRepayLoanModal(null)
      setLoanRepayAmount('')
      fetchActiveLoans()
      fetchTodaySummary()
      fetchBalance()
    } catch (err) {
      console.error(err)
    }
  }

  const pendingTasks = tasks.filter((t) => t.status === 'pending')

  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}
      className="animate-fade"
    >
      {/* Metrics Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 'var(--space-4)'
        }}
      >
        <div
          className="glass-panel"
          style={{ padding: 'var(--space-5)', borderRadius: 'var(--radius-lg)' }}
        >
          <h4 style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-xs)' }}>
            {t.vaultCredits}
          </h4>
          <p
            style={{
              fontSize: 'var(--font-size-3xl)',
              fontWeight: 800,
              color:
                balance < 0 ? 'var(--color-accent-danger)' : 'var(--color-accent-primary-light)',
              margin: 'var(--space-2) 0'
            }}
          >
            {balance} {t.points}
          </p>
        </div>

        <div
          className="glass-panel"
          style={{ padding: 'var(--space-5)', borderRadius: 'var(--radius-lg)' }}
        >
          <h4 style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-xs)' }}>
            {t.earnedToday}
          </h4>
          <p
            style={{
              fontSize: 'var(--font-size-3xl)',
              fontWeight: 800,
              color: 'var(--color-accent-success)',
              margin: 'var(--space-2) 0'
            }}
          >
            +{todayEarned} {t.points}
          </p>
        </div>

        <div
          className="glass-panel"
          style={{ padding: 'var(--space-5)', borderRadius: 'var(--radius-lg)' }}
        >
          <h4 style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-xs)' }}>
            {t.spentToday}
          </h4>
          <p
            style={{
              fontSize: 'var(--font-size-3xl)',
              fontWeight: 800,
              color: 'var(--color-accent-danger)',
              margin: 'var(--space-2) 0'
            }}
          >
            -{todaySpent} {t.points}
          </p>
        </div>

        <div
          className="glass-panel"
          style={{ padding: 'var(--space-5)', borderRadius: 'var(--radius-lg)' }}
        >
          <h4 style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-xs)' }}>
            {t.pendingTasks}
          </h4>
          <p
            style={{
              fontSize: 'var(--font-size-3xl)',
              fontWeight: 800,
              color: 'var(--color-accent-warning)',
              margin: 'var(--space-2) 0'
            }}
          >
            {pendingTasks.length}
          </p>
        </div>
      </div>

      {/* Warning Alert if Balance is Negative */}
      {balance < 0 && (
        <div
          className="glass-panel"
          style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid var(--color-accent-danger)',
            padding: 'var(--space-4)',
            borderRadius: 'var(--radius-lg)',
            color: 'var(--color-accent-danger)',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)'
          }}
        >
          ⚠️ {t.loanNegativeWarning}
        </div>
      )}

      {/* Two-Column Grid for Tasks and Loans */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
          gap: 'var(--space-4)'
        }}
      >
        {/* Task Summary List */}
        <div
          className="glass-panel"
          style={{ padding: 'var(--space-6)', borderRadius: 'var(--radius-lg)' }}
        >
          <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-lg)' }}>
            {t.pendingQueue}
          </h3>
          {pendingTasks.length === 0 ? (
            <p style={{ color: 'var(--color-text-muted)' }}>{t.noPendingTasks}</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {pendingTasks.slice(0, 4).map((task) => (
                <div
                  key={task.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: 'var(--space-3) var(--space-4)',
                    background: 'var(--color-bg-secondary)',
                    borderRadius: 'var(--radius-md)'
                  }}
                >
                  <div>
                    <h4 style={{ fontSize: 'var(--font-size-sm)' }}>{task.title}</h4>
                    {task.definitionOfDone && (
                      <p
                        style={{
                          fontSize: 'var(--font-size-xs)',
                          color: 'var(--color-text-muted)',
                          margin: '2px 0',
                          fontStyle: 'italic'
                        }}
                      >
                        🎯 DoD: {task.definitionOfDone}
                      </p>
                    )}
                    <span
                      style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}
                    >
                      {task.category === 'work'
                        ? t.categoryWork
                        : task.category === 'study'
                          ? t.categoryStudy
                          : task.category === 'health'
                            ? t.categoryHealth
                            : task.category === 'personal'
                              ? t.categoryPersonal
                              : task.category}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                    <span
                      style={{
                        color: 'var(--color-accent-success)',
                        fontSize: 'var(--font-size-sm)',
                        fontWeight: 600
                      }}
                    >
                      +{task.pointsReward} {t.xp}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Loan Center Panel */}
        <div
          className="glass-panel"
          style={{
            padding: 'var(--space-6)',
            borderRadius: 'var(--radius-lg)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-4)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: 'var(--font-size-lg)' }}>💳 {t.loanTitle}</h3>
            <button
              onClick={() => setShowGetLoanModal(true)}
              className="btn btn-primary"
              style={{ padding: '4px 12px', fontSize: 'var(--font-size-xs)' }}
            >
              ➕ {t.loanGetBtn}
            </button>
          </div>

          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-3)',
              overflowY: 'auto',
              maxHeight: '250px',
              paddingRight: '2px'
            }}
          >
            <span
              style={{
                fontSize: 'var(--font-size-xs)',
                color: 'var(--color-text-muted)',
                fontWeight: 600
              }}
            >
              {t.loanActiveList}
            </span>
            {activeLoans.length === 0 ? (
              <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>
                {language === 'en'
                  ? 'No active loans. Keep it up!'
                  : 'Không có khoản vay nào. Hãy giữ vững phong độ!'}
              </p>
            ) : (
              activeLoans.map((loan) => {
                const totalDue = loan.principal + loan.interest
                return (
                  <div
                    key={loan.id}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      padding: 'var(--space-3)',
                      background: 'var(--color-bg-secondary)',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--color-border)',
                      gap: 'var(--space-2)'
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600 }}>
                        {t.loanPrincipal}: {loan.principal} {t.points}
                      </span>
                      <button
                        onClick={() => {
                          setShowRepayLoanModal(loan)
                          setLoanRepayAmount(Math.min(balance, totalDue).toString())
                        }}
                        className="btn btn-ghost"
                        style={{
                          padding: '2px 10px',
                          fontSize: 'var(--font-size-xs)',
                          color: 'var(--color-accent-success)',
                          borderColor: 'rgba(16, 185, 129, 0.3)'
                        }}
                        disabled={balance <= 0}
                      >
                        {t.loanRepayBtn}
                      </button>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 'var(--font-size-xs)',
                        color: 'var(--color-text-secondary)'
                      }}
                    >
                      <span>
                        📈 {t.loanInterest}: {loan.interest} {t.points} (10%/day)
                      </span>
                      <span style={{ color: 'var(--color-accent-warning)', fontWeight: 600 }}>
                        {language === 'en' ? 'Total Due:' : 'Tổng nợ:'} {totalDue} {t.points}
                      </span>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>

      {/* Loan Modals */}
      {(showGetLoanModal || showRepayLoanModal) && (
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
          {/* Get Loan Modal */}
          {showGetLoanModal && (
            <div
              className="glass-panel"
              style={{
                padding: 'var(--space-6)',
                borderRadius: 'var(--radius-lg)',
                maxWidth: '400px',
                width: '90%',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-4)',
                boxShadow: 'var(--shadow-lg)',
                borderColor: 'var(--color-border-accent)',
                background: 'var(--color-bg-secondary)',
                animation: 'scaleIn var(--transition-fast)'
              }}
            >
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700 }}>
                💳 {t.loanConfirmTakeTitle}
              </h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                {t.loanConfirmTakeDesc}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                <label style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600 }}>
                  {t.loanSelectAmount}
                </label>
                <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                  {[50, 100, 200].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setLoanTakeAmount(amt)}
                      className="btn"
                      style={{
                        flex: 1,
                        background:
                          loanTakeAmount === amt
                            ? 'var(--gradient-primary)'
                            : 'var(--color-bg-tertiary)',
                        color: 'var(--color-text-primary)',
                        border: '1px solid',
                        borderColor:
                          loanTakeAmount === amt
                            ? 'var(--color-accent-primary)'
                            : 'var(--color-border)',
                        borderRadius: 'var(--radius-md)'
                      }}
                    >
                      {amt} {t.points}
                    </button>
                  ))}
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: 'var(--space-3)',
                  justifyContent: 'flex-end',
                  marginTop: 'var(--space-2)'
                }}
              >
                <button onClick={() => setShowGetLoanModal(false)} className="btn btn-ghost">
                  {t.confirmNo}
                </button>
                <button onClick={handleTakeLoan} className="btn btn-primary">
                  {t.confirmYes}
                </button>
              </div>
            </div>
          )}

          {/* Repay Loan Modal */}
          {showRepayLoanModal && (
            <div
              className="glass-panel"
              style={{
                padding: 'var(--space-6)',
                borderRadius: 'var(--radius-lg)',
                maxWidth: '400px',
                width: '90%',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-4)',
                boxShadow: 'var(--shadow-lg)',
                borderColor: 'var(--color-accent-success)',
                background: 'var(--color-bg-secondary)',
                animation: 'scaleIn var(--transition-fast)'
              }}
            >
              <h3
                style={{
                  fontSize: 'var(--font-size-lg)',
                  fontWeight: 700,
                  color: 'var(--color-accent-success)'
                }}
              >
                💰 {t.loanRepayTitle}
              </h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                {t.loanRepayDesc}
              </p>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 'var(--font-size-xs)',
                  background: 'var(--color-bg-tertiary)',
                  padding: 'var(--space-2)',
                  borderRadius: 'var(--radius-sm)'
                }}
              >
                <span>
                  {language === 'en' ? 'Your Balance:' : 'Số dư của bạn:'}{' '}
                  <b>
                    {balance} {t.points}
                  </b>
                </span>
                <span>
                  {language === 'en' ? 'Total Owed:' : 'Tổng nợ:'}{' '}
                  <b>
                    {showRepayLoanModal.principal + showRepayLoanModal.interest} {t.points}
                  </b>
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                <label style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600 }}>
                  {t.loanRepayAmountLabel}
                </label>
                <input
                  type="number"
                  className="input-field"
                  min="1"
                  max={Math.min(
                    balance,
                    showRepayLoanModal.principal + showRepayLoanModal.interest
                  )}
                  value={loanRepayAmount}
                  onChange={(e) => setLoanRepayAmount(e.target.value)}
                  style={{ width: '100%' }}
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: 'var(--space-3)',
                  justifyContent: 'flex-end',
                  marginTop: 'var(--space-2)'
                }}
              >
                <button
                  onClick={() => {
                    setShowRepayLoanModal(null)
                    setLoanRepayAmount('')
                  }}
                  className="btn btn-ghost"
                >
                  {t.confirmNo}
                </button>
                <button
                  onClick={handleRepayLoan}
                  className="btn btn-success"
                  disabled={
                    !loanRepayAmount ||
                    parseInt(loanRepayAmount) <= 0 ||
                    parseInt(loanRepayAmount) > balance
                  }
                >
                  {t.loanRepayBtn}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
