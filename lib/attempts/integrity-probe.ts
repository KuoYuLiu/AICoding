/**
 * The integrity check (components/workspace/use-integrity.ts) fires fake paste and copy events to see
 * that the blocks still work. The blocks refuse them as usual but tell nobody: no toast for the student.
 */
const probes = new WeakSet<Event>();

export function markProbe<T extends Event>(event: T): T {
  probes.add(event);
  return event;
}

export function isProbe(event: Event): boolean {
  return probes.has(event);
}
