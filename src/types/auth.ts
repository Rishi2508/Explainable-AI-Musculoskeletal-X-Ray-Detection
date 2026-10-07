export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Radiologist' | 'Orthopedic Resident' | 'Clinical Reviewer' | 'Researcher';
  institution: string;
  avatarUrl?: string;
  lastLogin: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  expiresAt: number | null;
}
