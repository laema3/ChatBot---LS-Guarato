export type UserProfile = {
  uid: string;
  email: string;
  displayName: string | null;
  role: 'ADMIN' | 'ATTENDANT_TOTAL' | 'ATTENDANT_LIMITED';
  sector?: string;
  online: boolean;
};
