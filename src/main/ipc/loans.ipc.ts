import { ipcMain } from 'electron'
import { LoanService } from '../services/loan.service'

export function registerLoanHandlers(loanService: LoanService) {
  ipcMain.handle('loans:getActive', () => {
    return loanService.getActiveLoans()
  })

  ipcMain.handle('loans:take', (_event, amount: number) => {
    return loanService.takeLoan(amount)
  })

  ipcMain.handle('loans:repay', (_event, id: string, amount: number) => {
    return loanService.repayLoan(id, amount)
  })
}
