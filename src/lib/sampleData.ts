import type { Room } from './types';

export const CURRENT_TIME = 540; // 09:00 in minutes from midnight

export const ROOMS: Room[] = [
  {
    id: 'room-a',
    name: 'Room A',
    blocked: false,
    bookings: [{ start: 600, end: 660, label: 'Existing booking · 10:00–11:00' }],
  },
  {
    id: 'room-b',
    name: 'Room B',
    blocked: true,
    bookings: [{ start: 600, end: 660, label: 'Existing booking · 10:00–11:00' }],
  },
];
