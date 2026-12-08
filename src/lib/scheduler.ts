import { runUpNewsDiscovery } from "./discovery";
import { getSiteSettings } from "./queries";

const INTERVAL_MS = 45 * 60 * 1000; // 45 minutes (within 30-60 min requirement)

declare global {
  var __s4DiscoveryTimer: ReturnType<typeof setInterval> | undefined;
  var __s4DiscoveryRunning: boolean | undefined;
}

export async function runScheduledDiscoveryIfDue(force = false) {
  if (globalThis.__s4DiscoveryRunning) return;
  globalThis.__s4DiscoveryRunning = true;
  try {
    const settings = getSiteSettings();
    const lastSync = settings.last_discovery_sync_at;
    if (!force && lastSync) {
      const elapsed = Date.now() - new Date(lastSync).getTime();
      if (!Number.isNaN(elapsed) && elapsed < 30 * 60 * 1000) {
        return;
      }
    }
    await runUpNewsDiscovery({ limitPerFeed: 10, maxAgeHours: 48 });
  } catch (err) {
    console.error("[S4 Scheduler] Discovery run error:", err);
  } finally {
    globalThis.__s4DiscoveryRunning = false;
  }
}

export function startDiscoveryScheduler() {
  if (globalThis.__s4DiscoveryTimer) return;

  // Initial delayed check 15s after server boot
  setTimeout(() => {
    void runScheduledDiscoveryIfDue(false);
  }, 15_000);

  globalThis.__s4DiscoveryTimer = setInterval(() => {
    void runScheduledDiscoveryIfDue(false);
  }, INTERVAL_MS);
}
