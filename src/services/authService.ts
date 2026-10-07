import { IAuthService } from '../types/services';
import { User } from '../types/auth';

const STORAGE_KEY = 'msk_xai_auth_user';

export const mockDefaultUser: User = {
  id: 'usr-rad-01',
  name: 'Dr. Sarah Lin, MD',
  email: 'clinician@hospital.org',
  role: 'Radiologist',
  institution: 'Department of Musculoskeletal Radiology, University Medical Center',
  avatarUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=200',
  lastLogin: new Date().toISOString(),
};

export class MockAuthService implements IAuthService {
  async login(usernameOrEmail: string, _password: string): Promise<User> {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 600));

    // Allow quick login with mock credentials or fallback demo
    const user: User = {
      ...mockDefaultUser,
      email: usernameOrEmail.includes('@') ? usernameOrEmail : `${usernameOrEmail}@hospital.org`,
      lastLogin: new Date().toISOString(),
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    return user;
  }

  getCurrentUser(): User | null {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored) as User;
      }
    } catch {
      // fallback
    }
    // Default to mock clinician for frictionless demo testing
    return mockDefaultUser;
  }

  async logout(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    localStorage.removeItem(STORAGE_KEY);
  }

  validateSession(): boolean {
    return true;
  }
}

export const authService = new MockAuthService();
