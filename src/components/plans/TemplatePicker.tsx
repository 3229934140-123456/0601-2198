import { useState } from 'react';
import { LayoutTemplate, Check, ChevronRight, Dumbbell } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useAppStore } from '@/store/useAppStore';

interface TemplatePickerProps {
  open: boolean;
  onClose: () => void;
  onApply: (templateId: string) => void;
  selectedMemberName?: string;
}

const categoryColors: Record<string, any> = {
  减脂: 'danger',
  增肌: 'success',
  康复: 'info',
  塑形: 'warning'
};

export default function TemplatePicker({
  open,
  onClose,
  onApply,
  selectedMemberName
}: TemplatePickerProps) {
  const templates = useAppStore((s) => s.templates);
  const templateExercises = useAppStore((s) => s.templateExercises);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  const handleApply = () => {
    if (!selectedId) return;
    if (!confirming && selectedMemberName) {
      setConfirming(true);
      return;
    }
    onApply(selectedId);
    setSelectedId(null);
    setConfirming(false);
    onClose();
  };

  const getExerciseCount = (templateId: string) => {
    return templateExercises.filter((te) => te.templateId === templateId).length;
  };

  return (
    <Modal
      open={open}
      onClose={() => {
        onClose();
        setSelectedId(null);
        setConfirming(false);
      }}
      title="选择训练模板"
      description={
        confirming && selectedMemberName
          ? `确认将模板应用到会员「${selectedMemberName}」的当前计划？`
          : '选择一个模板快速生成训练计划'
      }
      footer={
        <div className="flex items-center gap-3 w-full">
          <Button
            variant="secondary"
            onClick={() => {
              if (confirming) {
                setConfirming(false);
              } else {
                onClose();
                setSelectedId(null);
              }
            }}
            className="flex-1"
          >
            {confirming ? '返回' : '取消'}
          </Button>
          <Button
            onClick={handleApply}
            disabled={!selectedId}
            className="flex-1"
          >
            {confirming ? (
              <>
                <Check className="w-4 h-4" />
                确认应用
              </>
            ) : (
              <>
                {selectedId ? '应用模板' : '请选择模板'}
                <ChevronRight className="w-4 h-4" />
              </>
            )}
          </Button>
        </div>
      }
    >
      <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
        {templates.length === 0 ? (
          <div className="text-center py-12">
            <LayoutTemplate className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400 text-sm">暂无训练模板</p>
            <p className="text-slate-500 text-xs mt-1">保存当前计划为模板后可在此选择</p>
          </div>
        ) : (
          templates.map((tpl) => {
            const count = getExerciseCount(tpl.id);
            const isSelected = selectedId === tpl.id;
            return (
              <Card
                key={tpl.id}
                onClick={() => setSelectedId(tpl.id)}
                className={`p-4 cursor-pointer transition-all ${
                  isSelected
                    ? 'border-blue-500/60 ring-2 ring-blue-500/30 bg-blue-500/5'
                    : 'hover:border-slate-600'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-lg flex-shrink-0 flex items-center justify-center ${
                        isSelected
                          ? 'bg-gradient-to-br from-blue-500 to-orange-500'
                          : 'bg-slate-800'
                      }`}
                    >
                      <LayoutTemplate
                        className={`w-5 h-5 ${isSelected ? 'text-white' : 'text-slate-400'}`}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-semibold text-slate-100">{tpl.name}</h4>
                        <Badge
                          variant={categoryColors[tpl.category] || 'default'}
                          className="text-xs"
                        >
                          {tpl.category}
                        </Badge>
                      </div>
                      {tpl.description && (
                        <p className="text-sm text-slate-400 mt-1 line-clamp-2">
                          {tpl.description}
                        </p>
                      )}
                      <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                        <Dumbbell className="w-3.5 h-3.5" />
                        <span>{count} 个动作</span>
                      </div>
                    </div>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all mt-1 ${
                      isSelected
                        ? 'border-blue-500 bg-blue-500'
                        : 'border-slate-600'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 text-white" />}
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </Modal>
  );
}
