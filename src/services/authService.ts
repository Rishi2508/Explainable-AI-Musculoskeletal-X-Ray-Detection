import { IAuthService, LoginOptions } from '../types/services';
import { User, AuthSession } from '../types/auth';

const STORAGE_SESSION_KEY = 'msk_xai_auth_session';

export const DEMO_CLINICIAN_PROFILES: { [email: string]: { user: User; defaultPassword: string } } = {
  'clinician@hospital.org': {
    user: {
      id: 'usr-rad-01',
      name: 'Dr. Sarah Lin, MD',
      email: 'clinician@hospital.org',
      role: 'Radiologist',
      institution: 'Stanford Health Care / University Medical Center',
      department: 'Department of Musculoskeletal Radiology',
      avatarUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=200',
      lastLogin: new Date().toISOString(),
    },
    defaultPassword: 'clinician2026',
  },
  'resident@hospital.org': {
    user: {
      id: 'usr-res-02',
      name: 'Dr. Marcus Vance, MD',
      email: 'resident@hospital.org',
      role: 'Orthopedic Resident',
      institution: 'University Orthopedic & Trauma Center',
      department: 'Department of Orthopedic Surgery',
      avatarUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200',
      lastLogin: new Date().toISOString(),
    },
    defaultPassword: 'resident2026',
  },
  'reviewer@hospital.org': {
    user: {
      id: 'usr-rev-03',
      name: 'Dr. Elena Rostova, MD',
      email: 'reviewer@hospital.org',
      role: 'Clinical Reviewer',
      institution: 'Regional Quality & Clinical AI Oversight Board',
      department: 'Clinical Decision Support Audit Unit',
      avatarUrl: 'https://images.unsplash.com/photo-1594824813628-97ffb762506e?auto=format&fit=crop&q=80&w=200',
      lastLogin: new Date().toISOString(),
    },
    defaultPassword: 'reviewer2026',
  },
};

export const defaultClinician = DEMO_CLINICIAN_PROFILES['clinician@hospital.org'].user;

export class MockAuthService implements IAuthService {
  async login(usernameOrEmail: string, password: string, options?: LoginOptions): Promise<User> {
    // Simulate network authentication handshake (450ms)
    await new Promise((resolve) => setTimeout(resolve, 450));

    const cleanInput = usernameOrEmail.trim().toLowerCase();
    const cleanPassword = password.trim();

    // Check for explicit failure conditions to test Flow 02's Login Failure state
    if (
      cleanPassword.toLowerCase() === 'invalid' ||
      cleanPassword.toLowerCase() === 'wrong' ||
      cleanPassword.toLowerCase() === 'fail'
    ) {
      throw new Error(
        'Authentication failed: Invalid institutional credentials. Please verify your institutional email/ID and security key.'
      );
    }

    // Check against demo database
    let matchedUser: User;
    if (DEMO_CLINICIAN_PROFILES[cleanInput]) {
      const demoAccount = DEMO_CLINICIAN_PROFILES[cleanInput];
      // If entered password is neither the default password nor a valid test password
      if (cleanPassword !== demoAccount.defaultPassword && cleanPassword !== 'demo2026' && cleanPassword !== 'password') {
        throw new Error(
          'Authentication failed: Password does not match institutional directory records.'
        );
      }
      matchedUser = demoAccount.user;
    } else {
      // Allow custom email for generic tests unless password indicates failure
      if (cleanPassword.length < 4) {
        throw new Error('Authentication failed: Password must be at least 4 characters long.');
      }
      const formattedEmail = cleanInput.includes('@') ? cleanInput : `${cleanInput}@hospital.org`;
      matchedUser = {
        id: `usr-${Math.random().toString(36).substring(2, 7)}`,
        name: cleanInput.includes('.')
          ? cleanInput.split('@')[0].split('.').map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join(' ')
          : 'Clinical Reviewer',
        email: formattedEmail,
        role: 'Clinical Reviewer',
        institution: 'University Medical Center',
        department: 'Diagnostic Radiology & Screening',
        lastLogin: new Date().toISOString(),
      };
    }

    // Session lifespan: 30 minutes by default, 24 hours if rememberMe
    const durationMs = options?.rememberMe ? 24 * 60 * 60 * 1000 : 30 * 60 * 1000;
    const session: AuthSession = {
      token: `msk-mock-jwt-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
      user: { ...matchedUser, lastLogin: new Date().toISOString() },
      issuedAt: Date.now(),
      expiresAt: Date.now() + durationMs,
      rememberMe: !!options?.rememberMe,
    };

    localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(session));
    return session.user;
  }

  getCurrentSession(): AuthSession | null {
    try {
      const stored = localStorage.getItem(STORAGE_SESSION_KEY);
      if (stored) {
        const session = JSON.parse(stored) as AuthSession;
        // Check if expired
        if (Date.now() > session.expiresAt) {
          localStorage.removeItem(STORAGE_SESSION_KEY);
          return null;
        }
        return session;
      }
    } catch {
      localStorage.removeItem(STORAGE_SESSION_KEY);
    }
    return null;
  }

  getCurrentUser(): User | null {
    const session = this.getCurrentSession();
    return session ? session.user : null;
  }

  async logout(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 200));
    localStorage.removeItem(STORAGE_SESSION_KEY);
  }

  validateSession(): boolean {
    const session = this.getCurrentSession();
    return session !== null && Date.now() <= session.expiresAt;
  }

  expireSessionNow(): void {
    const stored = localStorage.getItem(STORAGE_SESSION_KEY);
    if (stored) {
      try {
        const session = JSON.parse(stored) as AuthSession;
        // Set expiry in the past
        session.expiresAt = Date.now() - 5000;
        localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(session));
      } catch {
        localStorage.removeItem(STORAGE_SESSION_KEY);
      }
    }
  }
}

export const authService = new MockAuthService();
