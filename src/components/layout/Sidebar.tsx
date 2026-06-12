import { NavLink } from "react-router-dom";
import {
  Users,
  ClipboardList,
  NotebookPen,
  Activity,
  Calendar,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/members", label: "会员列表", icon: Users },
  { to: "/plans", label: "训练计划", icon: ClipboardList },
  { to: "/records", label: "课后记录", icon: NotebookPen },
  { to: "/assessments", label: "体测对比", icon: Activity },
  { to: "/calendar", label: "预约日历", icon: Calendar },
];

export function Sidebar() {
  return (
    <aside className="w-[240px] h-screen flex flex-col bg-gradient-to-b from-slate-900 to-slate-800 border-r border-slate-800/50 flex-shrink-0">
      <div className="h-16 flex items-center gap-3 px-5 border-b border-slate-800/50">
        <span className="text-2xl">🏋️</span>
        <div>
          <div className="font-bold text-white text-sm">SmartGym</div>
          <div className="text-[11px] text-slate-400">训练管理</div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/25"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-700/50"
              )
            }
          >
            <Icon className="w-5 h-5 flex-shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-800/50">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/50">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-orange-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            李
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-slate-200 truncate">
              李教练
            </div>
            <div className="text-[11px] text-slate-400">私教主管</div>
          </div>
          <button className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-400 hover:bg-slate-700/50 transition-colors">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
