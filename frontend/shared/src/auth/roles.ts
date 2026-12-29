/** Roles de la aplicación. Mantener sincronizado con `backend/app/core/security.py` (Role). */
export const ROLES = ['user', 'admin', 'superadmin'] as const
export type Role = (typeof ROLES)[number]

export function parseRole(value: unknown): Role {
  return ROLES.includes(value as Role) ? (value as Role) : 'user'
}

/** `superadmin` tiene siempre todos los permisos (igual que en el backend y en RLS). */
export function hasRole(current: Role, required: readonly Role[]): boolean {
  return current === 'superadmin' || required.includes(current)
}
