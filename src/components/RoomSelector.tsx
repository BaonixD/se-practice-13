import { Building2, Lock } from 'lucide-react';
import type { Room } from '@/lib/types';

interface RoomSelectorProps {
  rooms: Room[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export function RoomSelector({ rooms, selectedId, onSelect }: RoomSelectorProps) {
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-2">Select a room</label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {rooms.map((room) => {
          const active = room.id === selectedId;
          return (
            <button
              key={room.id}
              type="button"
              onClick={() => onSelect(room.id)}
              className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all ${
                active
                  ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-500/30'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                  active ? 'bg-sky-500 text-white' : 'bg-slate-100 text-slate-500'
                }`}
              >
                <Building2 size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-slate-800">{room.name}</span>
                <span className="block text-xs text-slate-500">
                  {room.blocked ? 'Blocked' : 'Open'}
                </span>
              </span>
              {room.blocked && (
                <Lock size={16} className="text-amber-500 shrink-0" aria-label="Room blocked" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
