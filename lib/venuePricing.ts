/**
 * Private venue pricing rules (mirrors backend/src/models/SystemSettings.ts).
 * The live numbers come from GET /bookings/venue-capacity; these are the fallbacks.
 */

/** The room seats 25; up to 50 standing. The guest picker never goes above 50. */
export const VENUE_SEATED_GUESTS = 25;
export const VENUE_MAX_GUESTS = 50;

/** One flat price for the whole venue for the first 5 hours, whatever the guest count. */
export const DEFAULT_VENUE_BASE_PRICE = 800;

export const VENUE_INCLUDED_HOURS = 5;

/** Capacity from the API, never above the room's 50 (standing) limit. */
export const clampCapacity = (n: unknown) => {
  const v = Number(n);
  return Number.isFinite(v) && v > 0 ? Math.min(v, VENUE_MAX_GUESTS) : VENUE_MAX_GUESTS;
};
