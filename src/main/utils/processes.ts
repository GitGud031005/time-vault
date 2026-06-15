import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec)

export interface SystemProcess {
  name: string
  pid: number
}

/**
 * Gets a clean list of running process names and IDs on Windows.
 */
export async function getRunningProcesses(): Promise<SystemProcess[]> {
  try {
    // Queries PowerShell for process name and ID, returning as JSON
    const cmd = `powershell -NoProfile -Command "Get-Process | Select-Object Name, Id | ConvertTo-Json"`
    const { stdout } = await execAsync(cmd, { timeout: 4000 })
    if (!stdout.trim()) return []
    
    const parsed = JSON.parse(stdout)
    const list = Array.isArray(parsed) ? parsed : [parsed]
    
    return list
      .filter((p: any) => p && p.Name)
      .map((p: any) => ({
        name: `${p.Name}.exe`.toLowerCase(), // Standardize to match monitored list
        pid: p.Id
      }))
  } catch (error) {
    console.error('Error fetching processes:', error)
    return []
  }
}

/**
 * Forcefully terminates a running process on Windows by name.
 */
export async function terminateProcess(processName: string): Promise<boolean> {
  try {
    const cleanName = processName.replace(/\.exe$/i, '')
    const cmd = `powershell -NoProfile -Command "Stop-Process -Name '${cleanName}' -Force"`
    await execAsync(cmd, { timeout: 3000 })
    return true
  } catch (error) {
    console.error(`Failed to terminate process ${processName}:`, error)
    return false
  }
}
