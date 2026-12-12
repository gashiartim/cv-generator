/**
 * Applies changes to an object. Returns the same object when each changed
 * value is already equal (Object.is), so a no-op change gives the same CV.
 */
export function patch<T extends object>(target: T, changes: Partial<T>): T {
  const keys = Object.keys(changes) as (keyof T)[]
  const changed = keys.some((key) => !Object.is(target[key], changes[key]))
  return changed ? { ...target, ...changes } : target
}
