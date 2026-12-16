/**
 * ─────────────────────────────────────────────────────────────
 *  ALL OUTLET MENUS LIVE IN THIS FILE.
 *
 *  ⚠️  The outlets, menus, prices and timings below are SAMPLE
 *  DATA, written so the app has something to show. Before you
 *  publish, walk around campus, photograph each menu board and
 *  replace these entries. Set `verified: true` on an outlet once
 *  its menu has been checked, which removes the "sample" badge.
 *
 *  Each menu row is:  [name, price in ₹, diet, popular?]
 *  diet: 'veg' | 'nonveg' | 'egg'
 * ─────────────────────────────────────────────────────────────
 */
import { Diet, MenuItem, Outlet } from './types';

type Row = [string, number, Diet, boolean?];

function section(outletId: string, category: string, rows: Row[]): MenuItem[] {
  return rows.map(([name, price, diet, popular], i) => ({
    id: `${outletId}-${category}-${i}`.toLowerCase().replace(/\s+/g, '-'),
    name,
    price,
    diet,
    category,
    popular: !!popular,
  }));
}

function menu(outletId: string, sections: Record<string, Row[]>): MenuItem[] {
  return Object.entries(sections).flatMap(([cat, rows]) => section(outletId, cat, rows));
}

export const OUTLETS: Outlet[] = [
  {
    id: 'food-court',
    name: 'Central Food Court',
    location: 'Near Technology Tower (TT)',
    zone: 'Central',
    tagline: 'North Indian, Chinese and South Indian under one roof',
    emoji: '🍛',
    color: '#E8572A',
    hours: { open: '07:30', close: '22:00' },
    cuisines: ['North Indian', 'Chinese', 'South Indian'],
    verified: false,
    menu: menu('food-court', {
      Breakfast: [
        ['Idli (2 pcs)', 30, 'veg'],
        ['Masala Dosa', 55, 'veg', true],
        ['Poori Masala', 50, 'veg'],
        ['Pongal', 45, 'veg'],
        ['Bread Omelette', 50, 'egg'],
      ],
      'North Indian': [
        ['Paneer Butter Masala', 130, 'veg', true],
        ['Dal Makhani', 100, 'veg'],
        ['Butter Chicken', 160, 'nonveg', true],
        ['Chicken Biryani', 150, 'nonveg', true],
        ['Veg Biryani', 110, 'veg'],
        ['Butter Naan', 35, 'veg'],
        ['Tandoori Roti', 20, 'veg'],
      ],
      Chinese: [
        ['Veg Fried Rice', 90, 'veg'],
        ['Chicken Fried Rice', 120, 'nonveg'],
        ['Veg Hakka Noodles', 90, 'veg'],
        ['Chilli Chicken', 140, 'nonveg', true],
        ['Gobi Manchurian', 100, 'veg'],
      ],
      Beverages: [
        ['Filter Coffee', 20, 'veg'],
        ['Masala Chai', 15, 'veg'],
        ['Fresh Lime Soda', 40, 'veg'],
      ],
    }),
  },
  {
    id: 'mh-food-park',
    name: 'MH Food Park',
    location: "Men's Hostel area",
    zone: "Men's Hostel",
    tagline: 'Late-night fuel for hostel life',
    emoji: '🌯',
    color: '#2E7D6B',
    hours: { open: '11:00', close: '02:00' },
    cuisines: ['Fast Food', 'Rolls', 'Chinese'],
    verified: false,
    menu: menu('mh-food-park', {
      Rolls: [
        ['Paneer Tikka Roll', 90, 'veg', true],
        ['Chicken Tikka Roll', 110, 'nonveg', true],
        ['Egg Roll', 70, 'egg'],
        ['Double Egg Chicken Roll', 130, 'nonveg'],
      ],
      Maggi: [
        ['Plain Maggi', 40, 'veg'],
        ['Cheese Maggi', 60, 'veg', true],
        ['Egg Maggi', 60, 'egg'],
        ['Chicken Maggi', 80, 'nonveg'],
      ],
      Sandwiches: [
        ['Veg Grilled Sandwich', 60, 'veg'],
        ['Cheese Corn Sandwich', 70, 'veg'],
        ['Chicken Club Sandwich', 100, 'nonveg'],
      ],
      Shakes: [
        ['Cold Coffee', 60, 'veg', true],
        ['Oreo Shake', 80, 'veg'],
        ['KitKat Shake', 90, 'veg'],
      ],
    }),
  },
  {
    id: 'lh-food-park',
    name: 'LH Food Park',
    location: "Ladies' Hostel area",
    zone: "Ladies' Hostel",
    tagline: 'Chaat, momos and comfort food',
    emoji: '🥟',
    color: '#B5487A',
    hours: { open: '11:00', close: '23:30' },
    cuisines: ['Chaat', 'Momos', 'Fast Food'],
    verified: false,
    menu: menu('lh-food-park', {
      Momos: [
        ['Veg Steamed Momos (6)', 60, 'veg', true],
        ['Paneer Momos (6)', 80, 'veg'],
        ['Chicken Steamed Momos (6)', 90, 'nonveg', true],
        ['Chicken Fried Momos (6)', 100, 'nonveg'],
      ],
      Chaat: [
        ['Pani Puri', 40, 'veg', true],
        ['Bhel Puri', 45, 'veg'],
        ['Dahi Puri', 55, 'veg'],
        ['Samosa Chaat', 50, 'veg'],
      ],
      'Fast Food': [
        ['Veg Burger', 70, 'veg'],
        ['Chicken Burger', 100, 'nonveg'],
        ['French Fries', 60, 'veg'],
        ['Peri Peri Fries', 75, 'veg'],
      ],
      Beverages: [
        ['Iced Tea', 50, 'veg'],
        ['Mango Lassi', 60, 'veg'],
      ],
    }),
  },
  {
    id: 'sjt-cafe',
    name: 'SJT Café',
    location: 'Silver Jubilee Tower, ground floor',
    zone: 'Academic',
    tagline: 'Quick bites between classes',
    emoji: '☕',
    color: '#6B4E3D',
    hours: { open: '08:00', close: '19:00' },
    cuisines: ['Café', 'Snacks', 'Bakery'],
    verified: false,
    menu: menu('sjt-cafe', {
      Coffee: [
        ['Espresso', 50, 'veg'],
        ['Cappuccino', 80, 'veg', true],
        ['Café Latte', 90, 'veg'],
        ['Hot Chocolate', 90, 'veg'],
      ],
      Snacks: [
        ['Veg Puff', 25, 'veg', true],
        ['Egg Puff', 30, 'egg'],
        ['Chicken Puff', 40, 'nonveg'],
        ['Samosa', 15, 'veg'],
        ['Veg Cutlet', 30, 'veg'],
      ],
      Bakery: [
        ['Chocolate Brownie', 60, 'egg', true],
        ['Blueberry Muffin', 55, 'egg'],
        ['Butter Croissant', 70, 'egg'],
      ],
    }),
  },
  {
    id: 'gdn-canteen',
    name: 'GDN Canteen',
    location: 'GD Naidu Block',
    zone: 'Academic',
    tagline: 'Budget South Indian meals',
    emoji: '🍚',
    color: '#C08A1E',
    hours: { open: '07:00', close: '20:00' },
    cuisines: ['South Indian', 'Meals'],
    verified: false,
    menu: menu('gdn-canteen', {
      Tiffin: [
        ['Idli Vada', 40, 'veg', true],
        ['Plain Dosa', 35, 'veg'],
        ['Onion Uttapam', 50, 'veg'],
        ['Medu Vada (2)', 30, 'veg'],
      ],
      Meals: [
        ['South Indian Thali', 80, 'veg', true],
        ['Curd Rice', 45, 'veg'],
        ['Lemon Rice', 45, 'veg'],
        ['Sambar Rice', 50, 'veg'],
        ['Egg Curry Meals', 90, 'egg'],
      ],
      Beverages: [
        ['Filter Coffee', 15, 'veg', true],
        ['Tea', 12, 'veg'],
        ['Buttermilk', 20, 'veg'],
      ],
    }),
  },
  {
    id: 'juice-corner',
    name: 'Juice & Shakes Corner',
    location: 'Near Anna Auditorium',
    zone: 'Central',
    tagline: 'Fresh juices, shakes and ice cream',
    emoji: '🥤',
    color: '#E0A100',
    hours: { open: '09:00', close: '22:30' },
    cuisines: ['Juices', 'Shakes', 'Desserts'],
    verified: false,
    menu: menu('juice-corner', {
      'Fresh Juices': [
        ['Watermelon Juice', 40, 'veg', true],
        ['Mosambi Juice', 50, 'veg'],
        ['Pineapple Juice', 50, 'veg'],
        ['ABC Juice', 70, 'veg'],
      ],
      Shakes: [
        ['Banana Shake', 50, 'veg'],
        ['Chikoo Shake', 60, 'veg'],
        ['Chocolate Shake', 70, 'veg', true],
        ['Cold Coffee', 60, 'veg'],
      ],
      Desserts: [
        ['Fruit Salad with Ice Cream', 80, 'veg'],
        ['Falooda', 90, 'veg', true],
        ['Brownie with Ice Cream', 100, 'egg'],
      ],
    }),
  },
  {
    id: 'library-kiosk',
    name: 'Library Coffee Kiosk',
    location: 'Outside the Central Library',
    zone: 'Academic',
    tagline: 'Caffeine for exam season',
    emoji: '📚',
    color: '#3D5A99',
    hours: { open: '08:00', close: '23:59' },
    cuisines: ['Coffee', 'Snacks'],
    verified: false,
    menu: menu('library-kiosk', {
      Hot: [
        ['Instant Coffee', 20, 'veg', true],
        ['Tea', 15, 'veg'],
        ['Hot Chocolate', 40, 'veg'],
      ],
      Cold: [
        ['Cold Coffee', 50, 'veg', true],
        ['Iced Tea', 40, 'veg'],
      ],
      Snacks: [
        ['Cookies (pack)', 20, 'veg'],
        ['Banana Chips', 25, 'veg'],
        ['Veg Sandwich', 45, 'veg'],
      ],
    }),
  },
  {
    id: 'night-canteen',
    name: 'Night Canteen',
    location: "Men's Hostel, Q Block side",
    zone: "Men's Hostel",
    tagline: 'Open when everything else is shut',
    emoji: '🌙',
    color: '#4A3F8C',
    hours: { open: '20:00', close: '03:00' },
    cuisines: ['Fried Rice', 'Parotta', 'Omelette'],
    verified: false,
    menu: menu('night-canteen', {
      Mains: [
        ['Parotta with Salna (2)', 50, 'veg', true],
        ['Chicken Kothu Parotta', 110, 'nonveg', true],
        ['Egg Fried Rice', 80, 'egg'],
        ['Veg Fried Rice', 70, 'veg'],
      ],
      Eggs: [
        ['Double Omelette', 40, 'egg', true],
        ['Egg Bhurji', 50, 'egg'],
        ['Boiled Eggs (2)', 25, 'egg'],
      ],
      Drinks: [
        ['Tea', 12, 'veg'],
        ['Badam Milk', 35, 'veg'],
      ],
    }),
  },
];

export function getOutlet(id: string): Outlet | undefined {
  return OUTLETS.find((o) => o.id === id);
}
