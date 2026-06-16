import { ipcMain, BrowserWindow } from 'electron'
import { LoanService } from '../services/loan.service'

export function registerLoanHandlers(loanService: LoanService) {
  const notifyWindows = () => {
    const win = BrowserWindow.getAllWindows()[0]
    if (win) {
      win.webContents.send('loans:updated')
      win.webContents.send('points:updated', loanService.pointsService.getBalance())
    }
  }

  ipcMain.handle('loans:getActive', () => {
    return loanService.getActiveLoans()
  })

  ipcMain.handle('loans:take', (_event, amount: number) => {
    const res = loanService.takeLoan(amount)
    notifyWindows()
    return res
  })

  ipcMain.handle('loans:repay', (_event, id: string, amount: number) => {
    const res = loanService.repayLoan(id, amount)
    notifyWindows()
    return res
  })
}
