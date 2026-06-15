import { getDatabase } from './connection'
import { settings, timePointsLedger } from './schema'
import { eq } from 'drizzle-orm'

export async function seedDefaults() {
  const db = getDatabase()

  const defaultSettings = [
    { key: 'points.starting_balance', value: '30' },
    { key: 'monitor.poll_interval_ms', value: '5000' },
    { key: 'monitor.enabled', value: 'true' },
    { key: 'blocker.warning_threshold_points', value: '5' },
    { key: 'ui.theme', value: 'dark' },
    { key: 'ui.language', value: 'en' }
  ]

  for (const item of defaultSettings) {
    const exists = db.select().from(settings).where(eq(settings.key, item.key)).get()
    if (!exists) {
      db.insert(settings).values(item).run()
    }
  }

  // Award initial starting balance if ledger is empty
  const ledgerCount = db.select({ id: timePointsLedger.id }).from(timePointsLedger).limit(1).all()
  if (ledgerCount.length === 0) {
    db.insert(timePointsLedger).values({
      amount: 30,
      reason: 'bonus',
      referenceId: 'initial_signup'
    }).run()
  }
}
