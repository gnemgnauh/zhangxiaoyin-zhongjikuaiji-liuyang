import { PREBUILT_WEAK_POINTS } from '../types';

interface Props {
  progress: ReturnType<typeof import('../hooks/useProgress').useProgress>;
  onBack: () => void;
}

const TAG_MAP: Record<string, string> = {
  'beidi': '备抵科目',
  'mianzhi': '账面价值',
  'shuifei': '税费资本化',
  'zhejiu': '加速折旧',
  'chuzhi': '处置损益',
  'gongyun': '公允价值',
  'tancheng': '摊余成本',
};

export default function WeakPoints({ progress, onBack }: Props) {
  const { progress: p } = progress;
  const userWeak = p.userWeakPoints || {};

  return (
    <div className="max-w-3xl mx-auto">
      <button onClick={onBack} className="text-text-muted hover:text-text-primary text-sm mb-4 transition-colors">
        ← 返回仪表盘
      </button>
      <h1 className="text-2xl font-medium text-text-primary mb-6">🎯 易错点专区</h1>

      {/* Section 1: Pre-built reference weak points */}
      <div className="mb-8">
        <h2 className="text-lg font-medium text-text-primary mb-3">📖 常见易错点参考</h2>
        <p className="text-xs text-text-muted mb-4">以下为刘阳老师教材中归纳的7大常见易错类型，供参考学习。</p>
        <div className="grid grid-cols-2 gap-3">
          {PREBUILT_WEAK_POINTS.map(wp => {
            const userCount = userWeak[wp.id] || 0;
            return (
              <div key={wp.id} className="bg-bg-secondary border border-border-primary rounded-lg p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-sm font-medium text-text-primary">{wp.title}</h3>
                  {userCount > 0 && (
                    <span className="text-xs px-2 py-0.5 rounded bg-danger-bg text-danger whitespace-nowrap ml-2">
                      个人错 {userCount} 次
                    </span>
                  )}
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">{wp.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 2: User's own weak points */}
      <div>
        <h2 className="text-lg font-medium text-text-primary mb-3">👤 我的易错统计</h2>
        <p className="text-xs text-text-muted mb-4">根据你的做题记录自动生成，做错的题目越多，对应类型越需要加强。</p>
        {Object.keys(userWeak).length === 0 ? (
          <div className="bg-bg-secondary border border-border-primary rounded-lg p-8 text-center">
            <p className="text-text-secondary text-sm">暂无个人易错数据</p>
            <p className="text-text-muted text-xs mt-1">做题后，错题会自动归类到这里</p>
          </div>
        ) : (
          <div className="space-y-2">
            {Object.entries(userWeak)
              .sort(([, a], [, b]) => b - a)
              .map(([tag, count]) => {
                const label = TAG_MAP[tag] || tag;
                const wp = PREBUILT_WEAK_POINTS.find(w => w.id === tag);
                const maxW = Math.max(...Object.values(userWeak));
                const barPct = Math.round((count / maxW) * 100);
                return (
                  <div key={tag} className="bg-bg-secondary border border-border-primary rounded-lg p-3 flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-text-primary font-medium">{wp?.title || label}</div>
                    </div>
                    <div className="flex-1">
                      <div className="h-2 bg-bg-tertiary rounded-full overflow-hidden">
                        <div className="h-full bg-danger rounded-full transition-all" style={{ width: barPct + '%' }} />
                      </div>
                    </div>
                    <div className="text-sm font-semibold text-danger w-12 text-right">{count}次</div>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
}
