// Frontend mirror of the backend access model. The server is the source of
// truth — this only decides what to show so the UI stays clean.

export function isAdmin(user) {
  return user?.role === 'admin';
}

export function can(user, permission) {
  if (!user) return false;
  if (user.role === 'admin') return true;
  return (user.permissions || []).includes(permission);
}

// Per-screen visibility rules.
export function canSeeScreen(user, screen) {
  if (!user) return false;
  switch (screen) {
    case 'dashboard':
    case 'inbox':
    case 'freshness':
      return isAdmin(user);
    case 'users':
      return can(user, 'users:manage');
    case 'browser':
      return can(user, 'listings:read');
    case 'match':
    case 'proposal':
      return can(user, 'proposals:write');
    case 'proposals':
      return can(user, 'proposals:read');
    default:
      return false;
  }
}
