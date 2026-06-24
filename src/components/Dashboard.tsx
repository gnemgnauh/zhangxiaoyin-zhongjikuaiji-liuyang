import { CHAPTER_META } from '../types';
import type { UserProgress } from '../types';

interface Props {
  progress: ReturnType<typeof import('../hooks/useProgress').useProgress>;
  onSelectChapter: (id: number) => void;
}

export default function Dashboard({ progress, onSelectChapter }: Props) {
  const { totalStats } = progress;
  const accuracy = totalStats.completed > 0
    ? Math.round((totalStats.correct / totalStats.completed) * 100)
    : 0;

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-medium text-text-primary mb-8">学习仪表盘</h1>

      {/* Overall stats cards */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <StatCard label="总题量" value="398" sub="25 章" />
        <StatCard label="已完成" value={String(totalStats.completed)} sub={Math.round(totalStats.completed / 398 * 100) + '%'} />
        <StatCard label="正确率" value={accuracy + '%'} sub={totalStats.completed > 0 ? '' : '暂无数据'} highlight={accuracy >= 70 ? 'success' : accuracy < 50 ? 'danger' : 'warning'} />
        <StatCard label="错题数" value={String(totalStats.wrong)} sub="待复习" highlight={totalStats.wrong > 0 ? 'danger' : 'success'} />
      </div>

      {/* Chapter progress grid */}
      <h2 className="text-lg font-medium text-text-primary mb-4">章节进度</h2>
      <div className="grid grid-cols-5 gap-3">
        {CHAPTER_META.map(ch => {
          const stats = progress.getChapterProgress(ch.id);
          const pct = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
          const bg = stats.total === 0 ? 'bg-bg-tertiary' :
            pct === 100 ? 'bg-success-bg border-success/30' :
            pct >= 60 ? 'bg-warning-bg border-warning/30' :
            'bg-danger-bg border-danger/30';
          return (
            <button
              key={ch.id}
              onClick={() => onSelectChapter(ch.id)}
              className={`${bg} border border-border-primary rounded-lg p-3 text-left hover:border-border-accent transition-colors`}
            >
              <div className="text-xs text-text-muted">第{ch.id}章</div>
              <div className="text-sm font-medium text-text-primary mt-1">{ch.shortTitle}</div>
              <div className="flex justify-between items-center mt-2">
                <span className="text-xs text-text-muted">{ch.questionCount}题</span>
                {stats.total > 0 && (
                  <span className={`text-xs ${pct === 100 ? 'text-success' : pct >= 60 ? 'text-warning' : 'text-danger'}`}>
                    {stats.correct}/{stats.total}
                  </span>
                )}
              </div>
              {stats.total > 0 && (
                <div className="mt-1.5 h-1 bg-bg-primary rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${pct === 100 ? 'bg-success' : pct >= 60 ? 'bg-warning' : 'bg-danger'}`}
                    style={{ width: pct + '%' }}
                  />
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, highlight }: { label: string; value: string; sub: string; highlight?: string }) {
  const color = highlight === 'success' ? 'text-success' : highlight === 'danger' ? 'text-danger' : highlight === 'warning' ? 'text-warning' : 'text-text-primary';
  return (
    <div className="bg-bg-secondary border border-border-primary rounded-lg p-4">
      <div className="text-xs text-text-muted mb-1">{label}</div>
      <div className={`text-2xl font-semibold ${color}`}>{value}</div>
      {sub && <div className="text-xs text-text-muted mt-1">{sub}</div>}
    </div>
  );
}
