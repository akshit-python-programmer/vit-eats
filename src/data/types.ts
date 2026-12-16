export type Diet = 'veg' | 'nonveg' | 'egg';

export interface MenuItem {
  id: string;
  name: string;
  price: number; // INR
  diet: Diet;
  category: string;
  popular?: boolean;
  available?: boolean; // defaults to true
}

export interface Hours {
  open: string; // "HH:MM" 24h
  close: string; // "HH:MM" 24h, may be past midnight (e.g. "02:00")
}

export interface Outlet {
  id: string;
  name: string;
  location: string;
  zone: 'Academic' | "Men's Hostel" | "Ladies' Hostel" | 'Central';
  tagline: string;
  emoji: string;
  color: string;
  hours: Hours;
  cuisines: string[];
  verified: boolean; // false = sample data, needs checking on campus
  menu: MenuItem[];
}
