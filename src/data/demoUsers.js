export const DEMO_ADMIN_ACCOUNT = {
  id: 'admin-001',
  name: 'Admin User',
  email: 'admin@kisansetu.com',
  mobile: '9999999999',
  password: 'admin123',
  role: 'admin',
  avatar: null,
  createdAt: '2024-01-01T00:00:00.000Z',
};

export function ensureDemoAdminAccount(users) {
  const accounts = Array.isArray(users) ? users : [];
  if (accounts.some((account) => String(account?.role || '').toLowerCase() === 'admin')) {
    return accounts;
  }
  const demoEmail = DEMO_ADMIN_ACCOUNT.email.toLowerCase();
  const demoAdminExists = accounts.some((account) => (
    account
    && (
      String(account.id ?? '') === DEMO_ADMIN_ACCOUNT.id
      || String(account.email ?? '').trim().toLowerCase() === demoEmail
    )
  ));

  return demoAdminExists ? accounts : [...accounts, DEMO_ADMIN_ACCOUNT];
}

const demoUsers = [];

export default demoUsers;
