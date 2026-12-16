// Save backups: the whole saved game as a JSON file the player keeps, and the checks that
// decide whether a file can replace the game on this device.

export const BACKUP_KIND = 'trucks-and-stuff-backup';

// The backup is the save itself, marked so a stray JSON file is not mistaken for one.
export function backupText(save) {
  return JSON.stringify({ ...save, backup: BACKUP_KIND, backedUpAt: Date.now() });
}

export const backupName = (save) => `trucks-and-stuff-day-${save.day}.json`;

// Returns { save } ready to store, or { error } in words the player can act on.
export function readBackup(text) {
  let save;
  try {
    save = JSON.parse(text);
  } catch {
    return { error: 'This file is not a Trucks & Stuff backup.' };
  }
  if (!save || typeof save !== 'object' || save.backup !== BACKUP_KIND)
    return { error: 'This file is not a Trucks & Stuff backup.' };
  if (save.version !== 1) return { error: 'This backup comes from a newer version of the game.' };
  if (!save.nodes || !save.lanes || !Array.isArray(save.fleet) || !Number.isFinite(save.day) || !Number.isFinite(save.cash))
    return { error: 'This backup is damaged and cannot be restored.' };
  const { backup, backedUpAt, ...rest } = save;
  // Restored games resume where the backup left off: no time passes for the days the file sat unused.
  return { save: { ...rest, savedAt: Date.now(), speed: 0, elapsed: rest.elapsed ?? 0 }, backedUpAt };
}

// One line per game for the confirmation: day, cash and fleet size.
export const backupSummary = (save) =>
  `Day ${save.day} · $${Math.round(save.cash).toLocaleString('en-US')} · ${save.fleet.length} ${save.fleet.length === 1 ? 'truck' : 'trucks'}`;
