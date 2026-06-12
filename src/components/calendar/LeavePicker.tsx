import { useState } from 'react';
import { CalendarDays, RefreshCw, FileText } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Label, Select } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { useAppStore } from '@/store/useAppStore';
import { formatDate } from '@/utils/date';
import type { Booking } from '@/types';

interface LeavePickerProps {
  booking: Booking | null;
  onClose: () => void;
  onComplete: () => void;
}

const LEAVE_REASONS = [
  '身体不适',
  '工作加班',
  '家庭事务',
  '外出旅行',
  '天气原因',
  '其他原因',
];

export default function LeavePicker({ booking, onClose, onComplete }: LeavePickerProps) {
  const members = useAppStore((s) => s.members);
  const markLeave = useAppStore((s) => s.markLeave);
  const addBooking = useAppStore((s) => s.addBooking);

  const [leaveDate, setLeaveDate] = useState(booking?.date || formatDate(new Date(), 'YYYY-MM-DD'));
  const [makeupDate, setMakeupDate] = useState('');
  const [makeupTime, setMakeupTime] = useState(booking?.startTime || '09:00');
  const [reason, setReason] = useState(LEAVE_REASONS[0]);
  const [autoCreate, setAutoCreate] = useState(true);

  const member = members.find((m) => m.id === booking?.memberId);

  const makeupEndTime = () => {
    const [h, m] = makeupTime.split(':').map(Number);
    return `${String(h + 1).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };

  const handleSubmit = () => {
    if (!booking) return;

    let mkTime: string | undefined;
    if (makeupDate && autoCreate) {
      mkTime = `${makeupTime}-${makeupEndTime()}`;
    }

    markLeave(booking.id, makeupDate || undefined, mkTime);

    if (autoCreate && makeupDate && !mkTime) {
      setTimeout(() => {
        addBooking({
          memberId: booking.memberId,
          date: makeupDate,
          startTime: makeupTime,
          endTime: makeupEndTime(),
          status: '待上课',
          isMakeup: true,
          makeupFor: booking.id,
          notes: `补课（${reason}）`,
        });
      }, 100);
    }

    onComplete();
    onClose();
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <FileText className="w-5 h-5 text-yellow-400" />
          请假 & 补课安排
        </CardTitle>
        {member && (
          <div className="text-sm text-slate-400 mt-1">会员：{member.name}</div>
        )}
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-2">
          <Label className="flex items-center gap-1.5">
            <CalendarDays className="w-3.5 h-3.5" />
            请假日期
          </Label>
          <Input type="date" value={leaveDate} onChange={(e) => setLeaveDate(e.target.value)} />
        </div>

        <div className="space-y-2">
          <Label>请假原因</Label>
          <Select value={reason} onChange={(e) => setReason(e.target.value)}>
            {LEAVE_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </Select>
        </div>

        <div className="rounded-lg border border-slate-700/50 bg-slate-800/30 p-4 space-y-4">
          <div className="flex items-center justify-between">
            <Label className="flex items-center gap-1.5 m-0">
              <RefreshCw className="w-3.5 h-3.5 text-blue-400" />
              安排补课
            </Label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={autoCreate}
                onChange={(e) => setAutoCreate(e.target.checked)}
                className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-blue-500 focus:ring-blue-500"
              />
              <span className="text-xs text-slate-400">自动创建补课预约</span>
            </label>
          </div>

          <div className="space-y-2">
            <Label>补课日期</Label>
            <Input type="date" value={makeupDate} onChange={(e) => setMakeupDate(e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label>补课时间</Label>
            <Input type="time" value={makeupTime} onChange={(e) => setMakeupTime(e.target.value)} />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <Button variant="secondary" className="flex-1" onClick={onClose}>
            取消
          </Button>
          <Button variant="primary" className="flex-1" onClick={handleSubmit}>
            确认请假
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
