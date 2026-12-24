export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Radiologist' | 'Orthopedic Resident' | 'Clinical Reviewer' | 'Researcher';
  institution: string;
  department: string;
  avatarUrl?: string;
  lastLogin: string;
}

export interface AuthSession {
  token: string;
  user: User;
  expiresAt: number; // timestamp in ms
  rememberMe: boolean;
  issuedAt: number;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  session: AuthSession | null;
  isExpired: boolean;
  isLoading: boolean;
}
