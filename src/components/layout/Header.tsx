import { useState } from "react";
import { useLocation } from "react-router-dom";
import {
  ChevronRight,
  CalendarClock,
  FileDown,
  Plus,
  UserPlus,
  CalendarPlus,
  Activity,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

const routeLabels: Record<string, string> = {
  members: "会员列表",
  plans: "训练计划",
  records: "课后记录",
  assessments: "体测对比",
  calendar: "预约日历",
};

const quickActions = [
  { label: "新建会员", icon: UserPlus },
  { label: "新建预约", icon: CalendarPlus },
  { label: "录入体测", icon: Activity },
];

export function Header() {
  const location = useLocation();
  const [openDropdown, setOpenDropdown] = useState(false);

  const pathSegments = location.pathname.split("/").filter(Boolean);
  const currentPage = routeLabels[pathSegments[pathSegments.length - 1]] || "首页";

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-slate-800/50 bg-slate-900/30 backdrop-blur-sm flex-shrink-0">
      <div className="flex items-center gap-2 text-sm">
        <span className="text-slate-500">首页</span>
        <ChevronRight className="w-4 h-4 text-slate-600" />
        <span className="text-slate-200 font-medium">{currentPage}</span>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-3 h-9 rounded-lg bg-slate-800/50 border border-slate-700/50">
          <CalendarClock className="w-4 h-4 text-blue-400" />
          <span className="text-sm text-slate-300">今日预约</span>
          <Badge variant="info" className="px-2 py-0">
            12
          </Badge>
        </div>

        <Button variant="secondary" size="sm">
          <FileDown className="w-4 h-4" />
          导出会员摘要
        </Button>

        <div className="relative">
          <Button
            variant="primary"
            size="sm"
            onClick={() => setOpenDropdown(!openDropdown)}
          >
            <Plus className="w-4 h-4" />
            新建
            <ChevronRight
              className={cn(
                "w-3 h-3 transition-transform",
                openDropdown && "rotate-90"
              )}
            />
          </Button>

          {openDropdown && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setOpenDropdown(false)}
              />
              <div className="absolute right-0 top-full mt-2 w-48 py-2 rounded-xl border border-slate-700/50 bg-slate-800 shadow-2xl z-20 animate-scale-in">
                {quickActions.map(({ label, icon: Icon }) => (
                  <button
                    key={label}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-700/50 hover:text-white transition-colors text-left"
                    onClick={() => setOpenDropdown(false)}
                  >
                    <Icon className="w-4 h-4 text-blue-400" />
                    {label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
