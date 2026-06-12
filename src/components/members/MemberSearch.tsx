import { Search, Filter, ArrowUpDown } from 'lucide-react';
import { Input, Select, Label } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

interface MemberSearchProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  goalFilter: string;
  onGoalFilterChange: (value: string) => void;
  activityFilter: string;
  onActivityFilterChange: (value: string) => void;
  sortBy: string;
  onSortChange: (value: string) => void;
}

export default function MemberSearch({
  searchQuery,
  onSearchChange,
  goalFilter,
  onGoalFilterChange,
  activityFilter,
  onActivityFilterChange,
  sortBy,
  onSortChange
}: MemberSearchProps) {
  return (
    <div className="glass border border-slate-800/50 rounded-xl p-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="space-y-1.5">
          <Label className="text-xs">搜索会员</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="输入姓名搜索..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">目标类型</Label>
          <Select value={goalFilter} onChange={(e) => onGoalFilterChange(e.target.value)}>
            <option value="all">全部目标</option>
            <option value="减脂">减脂</option>
            <option value="增肌">增肌</option>
            <option value="康复">康复</option>
            <option value="塑形">塑形</option>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">活跃度</Label>
          <Select value={activityFilter} onChange={(e) => onActivityFilterChange(e.target.value)}>
            <option value="all">全部</option>
            <option value="week">本周活跃</option>
            <option value="month">本月活跃</option>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">排序方式</Label>
          <Select value={sortBy} onChange={(e) => onSortChange(e.target.value)}>
            <option value="name">按姓名</option>
            <option value="joinDate">按入会时间</option>
            <option value="lastTraining">按最近训练</option>
          </Select>
        </div>
      </div>
    </div>
  );
}
