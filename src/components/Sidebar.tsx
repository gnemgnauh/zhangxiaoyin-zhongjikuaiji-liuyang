import type { UserProgress } from '../types';
import { CHAPTER_META } from '../types';

interface Props {
  progress: ReturnType<typeof import('../hooks/useProgress').useProgress>;
  currentChapterId: number | null;
  onSelectChapter: (id: number) => void;
  onDashboard: () => void;
  onWeakPoints: () => void;
  onWrongBook: () => void;
}

export default function Sidebar({ progress, currentChapterId, onSelectChapter, onDashboard, onWeakPoints, onWrongBook }: Props) {
  const { totalStats } = progress;
  const accuracy = totalStats.completed > 0
    ? Math.round((totalStats.correct / totalStats.completed) * 100)
    : 0;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Stats */}
      <div className="p-3 border-b border-border-primary space-y-1 text-xs">
        <div className="flex justify-between">
          <span className="text-text-muted">进度</span>
          <span>{totalStats.completed} / 398 题</span>
        </div>
        <div className="flex justify-between">
          <span className="text-text-muted">正确率</span>
          <span className={accuracy >= 70 ? 'text-success' : accuracy >= 50 ? 'text-warning' : 'text-danger'}>{accuracy}%</span>
        </div>
        <div className="flex justify-between">
          <span className="text-text-muted">错题</span>
          <span className="text-danger">{totalStats.wrong} 道</span>
        </div>
      </div>

      {/* Nav links */}
      <div className="p-2 space-y-0.5 border-b border-border-primary">
        <button onClick={onDashboard} className="sidebar-link w-full text-left">
          📊 学习仪表盘
        </button>
        <button onClick={onWeakPoints} className="sidebar-link w-full text-left">
          🎯 易错点专区
        </button>
        <button onClick={onWrongBook} className="sidebar-link w-full text-left">
          📝 错题本
        </button>
      </div>

      {/* Chapter list */}
      <div className="flex-1 overflow-y-auto p-2">
        <div className="text-xs text-text-muted mb-2 px-2">章节列表</div>
        {CHAPTER_META.map(ch => {
          const stats = progress.getChapterProgress(ch.id);
          const done = stats.total > 0 && stats.correct === stats.total;
          const started = stats.total > 0 && stats.correct < stats.total;
          const isActive = ch.id === currentChapterId;
          return (
            <button
              key={ch.id}
              onClick={() => onSelectChapter(ch.id)}
              className={`sidebar-link w-full text-left flex items-center gap-2 ${isActive ? 'bg-accent-bg text-accent' : ''}`}
            >
              <span className="text-xs w-5 text-right">
                {done ? '✅' : started ? '🔄' : `${String(ch.id).padStart(2, '0')}`}
              </span>
              <span className="text-sm truncate">{ch.shortTitle}</span>
              <span className="text-xs text-text-muted ml-auto">{ch.questionCount}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
