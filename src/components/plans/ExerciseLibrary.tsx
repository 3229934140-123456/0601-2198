import { useState, useMemo } from 'react';
import { Search, Plus } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface ExerciseLibraryProps {
  open: boolean;
  onClose: () => void;
  dayOfWeek: number;
  onSelect: (exercise: { name: string; muscleGroup: string; sets: number; reps: number; weight: string; rpe: number }) => void;
}

const exerciseLibrary: Record<string, { name: string; defaultSets: number; defaultReps: number }[]> = {
  胸部: [
    { name: '平板卧推', defaultSets: 4, defaultReps: 10 },
    { name: '上斜哑铃卧推', defaultSets: 4, defaultReps: 12 },
    { name: '哑铃推胸', defaultSets: 4, defaultReps: 12 },
    { name: '双杠臂屈伸', defaultSets: 4, defaultReps: 12 },
    { name: '绳索夹胸', defaultSets: 3, defaultReps: 15 },
    { name: '俯卧撑', defaultSets: 4, defaultReps: 15 },
    { name: '器械推胸', defaultSets: 4, defaultReps: 12 },
    { name: '下斜卧推', defaultSets: 4, defaultReps: 10 },
    { name: '哑铃飞鸟', defaultSets: 3, defaultReps: 15 },
    { name: '悍马机推胸', defaultSets: 4, defaultReps: 12 },
    { name: 'TRX俯卧撑', defaultSets: 3, defaultReps: 12 },
    { name: '弹力带推胸', defaultSets: 3, defaultReps: 15 }
  ],
  背部: [
    { name: '高位下拉', defaultSets: 4, defaultReps: 12 },
    { name: '俯身哑铃划船', defaultSets: 4, defaultReps: 12 },
    { name: '坐姿划船', defaultSets: 4, defaultReps: 12 },
    { name: '引体向上', defaultSets: 4, defaultReps: 8 },
    { name: '单臂哑铃划船', defaultSets: 4, defaultReps: 12 },
    { name: 'T杠划船', defaultSets: 4, defaultReps: 10 },
    { name: '直臂下压', defaultSets: 3, defaultReps: 15 },
    { name: '硬拉', defaultSets: 5, defaultReps: 5 },
    { name: '面拉', defaultSets: 3, defaultReps: 15 },
    { name: '弹力带坐姿划船', defaultSets: 3, defaultReps: 15 },
    { name: '器械高位下拉', defaultSets: 4, defaultReps: 12 },
    { name: '超人式', defaultSets: 3, defaultReps: 15 }
  ],
  腿部: [
    { name: '深蹲', defaultSets: 5, defaultReps: 8 },
    { name: '腿举', defaultSets: 4, defaultReps: 15 },
    { name: '坐姿腿屈伸', defaultSets: 4, defaultReps: 15 },
    { name: '罗马尼亚硬拉', defaultSets: 4, defaultReps: 12 },
    { name: '保加利亚分腿蹲', defaultSets: 4, defaultReps: 12 },
    { name: '箭步蹲', defaultSets: 4, defaultReps: 12 },
    { name: '腿弯举', defaultSets: 4, defaultReps: 15 },
    { name: '小腿提踵', defaultSets: 4, defaultReps: 20 },
    { name: '靠墙静蹲', defaultSets: 3, defaultReps: 45 },
    { name: '徒手深蹲', defaultSets: 4, defaultReps: 15 },
    { name: '臀推', defaultSets: 4, defaultReps: 12 },
    { name: '台阶训练', defaultSets: 3, defaultReps: 20 }
  ],
  肩部: [
    { name: '坐姿哑铃推举', defaultSets: 4, defaultReps: 12 },
    { name: '哑铃侧平举', defaultSets: 4, defaultReps: 15 },
    { name: '哑铃前平举', defaultSets: 3, defaultReps: 15 },
    { name: '俯身哑铃飞鸟', defaultSets: 4, defaultReps: 15 },
    { name: '面拉', defaultSets: 3, defaultReps: 15 },
    { name: '杠铃推举', defaultSets: 5, defaultReps: 8 },
    { name: '阿诺德推举', defaultSets: 4, defaultReps: 12 },
    { name: '器械肩推', defaultSets: 4, defaultReps: 12 },
    { name: '绳索侧平举', defaultSets: 3, defaultReps: 15 },
    { name: '倒立撑', defaultSets: 3, defaultReps: 8 }
  ],
  核心: [
    { name: '平板支撑', defaultSets: 3, defaultReps: 60 },
    { name: '卷腹', defaultSets: 3, defaultReps: 20 },
    { name: '俄罗斯转体', defaultSets: 3, defaultReps: 30 },
    { name: '死虫式', defaultSets: 3, defaultReps: 12 },
    { name: '鸟狗式', defaultSets: 3, defaultReps: 10 },
    { name: '仰卧抬腿', defaultSets: 3, defaultReps: 15 },
    { name: '侧平板', defaultSets: 3, defaultReps: 30 },
    { name: '登山跑', defaultSets: 3, defaultReps: 30 },
    { name: '四点支撑对侧伸展', defaultSets: 3, defaultReps: 10 },
    { name: '猫牛式', defaultSets: 3, defaultReps: 10 },
    { name: '反向卷腹', defaultSets: 3, defaultReps: 20 },
    { name: '绳索卷腹', defaultSets: 4, defaultReps: 15 }
  ],
  有氧: [
    { name: '跑步机', defaultSets: 1, defaultReps: 30 },
    { name: '椭圆机', defaultSets: 1, defaultReps: 30 },
    { name: '划船机', defaultSets: 1, defaultReps: 20 },
    { name: '动感单车', defaultSets: 1, defaultReps: 30 },
    { name: '开合跳', defaultSets: 3, defaultReps: 60 },
    { name: '波比跳', defaultSets: 3, defaultReps: 10 },
    { name: '壶铃摆动', defaultSets: 4, defaultReps: 15 },
    { name: '台阶训练', defaultSets: 1, defaultReps: 25 },
    { name: '跳绳', defaultSets: 3, defaultReps: 100 },
    { name: '战绳', defaultSets: 4, defaultReps: 30 },
    { name: '滑雪机', defaultSets: 1, defaultReps: 20 },
    { name: '爬楼机', defaultSets: 1, defaultReps: 20 }
  ]
};

const tabs = Object.keys(exerciseLibrary);

export default function ExerciseLibrary({ open, onClose, dayOfWeek, onSelect }: ExerciseLibraryProps) {
  const [activeTab, setActiveTab] = useState(tabs[0]);
  const [search, setSearch] = useState('');

  const filteredExercises = useMemo(() => {
    const list = exerciseLibrary[activeTab] || [];
    if (!search.trim()) return list;
    return list.filter((e) => e.name.toLowerCase().includes(search.toLowerCase()));
  }, [activeTab, search]);

  const muscleGroup = activeTab;

  return (
    <Drawer open={open} onClose={onClose} title={`动作库 · ${dayOfWeek ? `周${['一', '二', '三', '四', '五', '六', '日'][dayOfWeek - 1]}` : ''}`}>
      <div className="space-y-4">
        <div className="flex gap-1 p-1 bg-slate-800/50 rounded-lg overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-shrink-0 px-3 py-1.5 text-sm font-medium rounded-md transition-all ${
                activeTab === tab
                  ? 'bg-gradient-to-r from-blue-500 to-orange-500 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="搜索动作..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
          {filteredExercises.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-sm">未找到匹配的动作</div>
          ) : (
            filteredExercises.map((ex, idx) => (
              <Card key={idx} className="p-3 hover:border-blue-500/50 transition-all cursor-pointer group">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-slate-100 text-sm">{ex.name}</h4>
                    <div className="flex items-center gap-2 mt-1.5">
                      <Badge variant="default" className="text-xs">{muscleGroup}</Badge>
                      <span className="text-xs text-slate-400">
                        {ex.defaultSets} × {ex.defaultReps}
                      </span>
                    </div>
                  </div>
                  <Button
                    variant="icon"
                    size="sm"
                    onClick={() =>
                      onSelect({
                        name: ex.name,
                        muscleGroup,
                        sets: ex.defaultSets,
                        reps: ex.defaultReps,
                        weight: muscleGroup === '有氧' ? '—' : '',
                        rpe: 7
                      })
                    }
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </Drawer>
  );
}
