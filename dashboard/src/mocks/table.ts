/**
 * Tiny localStorage-backed table for the mock API. Each feature owns its tables in
 * mocks/data/<feature>.ts. Clear site data (or call resetMockData) to restore the seed.
 */
export interface MockTable<T extends { id: string }> {
  all: () => T[]
  get: (id: string) => T | undefined
  insert: (row: T) => T
  update: (id: string, patch: Partial<T>) => T | undefined
  remove: (id: string) => boolean
}

const PREFIX = 'secondnest-mock:'

export function mockTable<T extends { id: string }>(name: string, seed: () => T[]): MockTable<T> {
  const key = PREFIX + name
  let rows: T[]
  try {
    const raw = localStorage.getItem(key)
    rows = raw ? (JSON.parse(raw) as T[]) : seed()
  } catch {
    rows = seed()
  }
  const save = () => localStorage.setItem(key, JSON.stringify(rows))

  return {
    all: () => rows,
    get: (id) => rows.find((r) => r.id === id),
    insert: (row) => {
      rows.unshift(row)
      save()
      return row
    },
    update: (id, patch) => {
      const row = rows.find((r) => r.id === id)
      if (!row) return undefined
      Object.assign(row, patch)
      save()
      return row
    },
    remove: (id) => {
      const before = rows.length
      rows = rows.filter((r) => r.id !== id)
      save()
      return rows.length < before
    },
  }
}

export function resetMockData() {
  Object.keys(localStorage)
    .filter((k) => k.startsWith(PREFIX))
    .forEach((k) => localStorage.removeItem(k))
}

export const newId = (prefix: string) => `${prefix}_${crypto.randomUUID().slice(0, 8)}`
export const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString()
