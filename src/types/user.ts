export type Address = {
  id: string;
  label?: string;
  line1: string;
  line2?: string;
  city: string;
  postalCode?: string;
  country?: string;
  isDefault?: boolean;
  lat?: number;
  lng?: number;
};

export type UserProfile = {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  birthDate?: string;
  addresses?: Address[];
};

export type UserPreferences = {
  marketingOptIn?: boolean;
  pushNotifications?: boolean;
  language?: string;
  theme?: "light" | "dark";
};
