export type Status = 'waiting' | 'in_room' | 'done' | 'absent' | 'report_only';

export interface Appt {
  id: string;
  token: number;
  order: number;
  status: Status;
  name: string;
}

/**
 * Returns appointments that are still waiting, sorted ascending by order.
 */
export function orderedWaiting(appts: Appt[]): Appt[] {
  return appts
    .filter((a) => a.status === 'waiting')
    .sort((a, b) => a.order - b.order);
}

/**
 * Moves the appointment with `id` to just before the appointment with `beforeId`
 * in queue order. All other appointments' relative order is unchanged.
 *
 * Throws when:
 *  - reason is blank or whitespace
 *  - id === beforeId (a patient cannot be moved before themselves)
 *
 * The function reassigns `order` values so that the moved item sits immediately
 * before `beforeId` without disturbing the relative order of anything else.
 */
export function moveBefore(
  appts: Appt[],
  id: string,
  beforeId: string,
  reason: string,
): Appt[] {
  if (!reason || reason.trim() === '') {
    throw new Error('A non-empty reason is required to move a patient.');
  }

  if (id === beforeId) {
    throw new Error('Cannot move a patient before themselves (id === beforeId).');
  }

  // Sort by current order to work with stable positions
  const sorted = [...appts].sort((a, b) => a.order - b.order);

  const movedIdx = sorted.findIndex((a) => a.id === id);
  const beforeIdx = sorted.findIndex((a) => a.id === beforeId);

  if (movedIdx === -1) throw new Error(`Appointment ${id} not found.`);
  if (beforeIdx === -1) throw new Error(`Appointment ${beforeId} not found.`);

  const moved = sorted[movedIdx];
  if (moved === undefined) throw new Error(`Appointment ${id} not found after sort.`);

  // Build the list without the moved item, then insert it before `beforeId`
  const without = sorted.filter((a) => a.id !== id);
  const targetIdx = without.findIndex((a) => a.id === beforeId);

  without.splice(targetIdx, 0, moved);

  // Reassign order values as integers 1..n
  return without.map((a, i) => ({ ...a, order: i + 1 }));
}
