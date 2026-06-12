import { AlertTriangle } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import type { Booking } from '@/types';

interface ConflictAlertProps {
  conflicts: Booking[];
  className?: string;
}

export default function ConflictAlert({ conflicts, className = '' }: ConflictAlertProps) {
  const members = useAppStore((s) => s.members);

  if (conflicts.length === 0) return null;

  const getMemberName = (memberId: string) => {
    const m = members.find((x) => x.id === memberId);
    return m?.name || '未知会员';
  };

  return (
    <div className={`rounded-lg border border-red-500/40 bg-red-500/15 p-4 ${className}`}>
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-red-400 mb-2">检测到时间冲突</div>
          <div className="space-y-1.5">
            {conflicts.map((c) => (
              <div
                key={c.id}
                className="text-xs text-red-300/90 flex items-center gap-2 bg-red-500/10 rounded px-2.5 py-1.5"
              >
                <span className="font-medium text-red-300">{getMemberName(c.memberId)}</span>
                <span className="text-red-400/60">·</span>
                <span className="text-red-300/80">
                  {c.startTime} - {c.endTime}
                </span>
                <span className="text-red-400/60">·</span>
                <span className="text-red-400/80">{c.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
