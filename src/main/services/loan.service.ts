import { getDatabase } from '../database/connection'
import { loans } from '../database/schema'
import { eq } from 'drizzle-orm'
import { PointsService } from './points.service'

export class LoanService {
  private db = getDatabase()
  public pointsService: PointsService

  constructor(pointsService: PointsService) {
    this.pointsService = pointsService
  }

  getActiveLoans() {
    return this.db.select().from(loans).where(eq(loans.status, 'active')).all()
  }

  takeLoan(amount: number) {
    if (amount <= 0) throw new Error('Loan amount must be positive')
    const active = this.getActiveLoans()
    if (active.length > 0) throw new Error('You already have an active loan')

    // Create loan record
    const newLoan = this.db
      .insert(loans)
      .values({
        principal: amount,
        interest: 0,
        status: 'active'
      })
      .returning()
      .get()

    // Add points to ledger
    this.pointsService.earnPoints(amount, 'loan_taken', newLoan.id)

    return newLoan
  }

  repayLoan(loanId: string, payAmount: number) {
    const loan = this.db.select().from(loans).where(eq(loans.id, loanId)).get()
    if (!loan || loan.status !== 'active') {
      throw new Error('Active loan not found')
    }

    const totalDue = loan.principal + loan.interest
    if (payAmount <= 0) throw new Error('Payment amount must be positive')

    const actualPayment = Math.min(payAmount, totalDue)

    // Deduct points from user ledger (force allowed to go negative if necessary, but UI enforces checking)
    this.pointsService.spendPoints(actualPayment, 'loan_repayment', loanId, true)

    let newInterest = loan.interest
    let newPrincipal = loan.principal

    if (actualPayment <= newInterest) {
      newInterest -= actualPayment
    } else {
      const remainingPay = actualPayment - newInterest
      newInterest = 0
      newPrincipal = Math.max(0, newPrincipal - remainingPay)
    }

    const isPaid = newPrincipal === 0 && newInterest === 0
    const updated = this.db
      .update(loans)
      .set({
        principal: newPrincipal,
        interest: newInterest,
        status: isPaid ? 'paid' : 'active'
      })
      .where(eq(loans.id, loanId))
      .returning()
      .get()

    return updated
  }

  accrueInterest(): number {
    const active = this.getActiveLoans()
    const now = new Date()
    let interestAccruedTotal = 0

    for (const loan of active) {
      const lastAppliedDateStr = (
        loan.lastInterestAppliedAt ||
        loan.createdAt ||
        new Date().toISOString()
      ).split('T')[0]
      const nowDateStr = now.toISOString().split('T')[0]

      if (nowDateStr !== lastAppliedDateStr) {
        // Calculate days passed since last interest application
        const lastAppliedTime = new Date(lastAppliedDateStr).getTime()
        const todayTime = new Date(nowDateStr).getTime()
        const diffTime = todayTime - lastAppliedTime
        const diffDays = Math.max(1, Math.floor(diffTime / (1000 * 60 * 60 * 24)))

        // 10% daily interest, minimum 1 point per day
        const dailyInterestRate = 0.1
        const calculatedDailyInterest = Math.max(1, Math.round(loan.principal * dailyInterestRate))
        const totalInterestToAdd = calculatedDailyInterest * diffDays

        this.db
          .update(loans)
          .set({
            interest: loan.interest + totalInterestToAdd,
            lastInterestAppliedAt: now.toISOString()
          })
          .where(eq(loans.id, loan.id))
          .run()

        interestAccruedTotal += totalInterestToAdd
      }
    }

    return interestAccruedTotal
  }

  checkLoanDeadlines(): number {
    const active = this.getActiveLoans()
    const now = new Date()
    let penaltiesAppliedCount = 0

    for (const loan of active) {
      if (loan.penaltyApplied === 1) continue

      const created = new Date(loan.createdAt || new Date().toISOString())
      const deadline = new Date(created.getTime() + 7 * 24 * 60 * 60 * 1000)

      if (now > deadline) {
        const penaltyAmount = loan.principal + loan.interest
        this.pointsService.spendPoints(penaltyAmount, 'loan_penalty', loan.id, true)

        this.db
          .update(loans)
          .set({
            penaltyApplied: 1
          })
          .where(eq(loans.id, loan.id))
          .run()

        penaltiesAppliedCount++
      }
    }

    return penaltiesAppliedCount
  }
}
