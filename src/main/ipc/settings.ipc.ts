import { ipcMain } from 'electron'
import { getDatabase } from '../database/connection'
import { settings } from '../database/schema'
import { eq } from 'drizzle-orm'

export function registerSettingsHandlers() {
  const db = getDatabase()

  ipcMain.handle('settings:get', (_e, key) => {
    const res = db.select().from(settings).where(eq(settings.key, key)).get()
    return res ? res.value : null
  })

  ipcMain.handle('settings:set', (_e, key, value) => {
    db.insert(settings)
      .values({ key, value })
      .onConflictDoUpdate({ target: settings.key, set: { value } })
      .run()
    return true
  })

  ipcMain.handle('settings:getAll', () => {
    return db.select().from(settings).all()
  })
}
