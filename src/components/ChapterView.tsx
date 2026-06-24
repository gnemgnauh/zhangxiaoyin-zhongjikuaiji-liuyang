import type { Chapter, Question, UserProgress } from '../types';

interface Props {
  chapter: Chapter;
  questions: Question[];
  progress: ReturnType<typeof import('../hooks/useProgress').useProgress>;
  onStartQuiz: () => void;
  onResetChapter: () => void;
  onBack: () => void;
}

export default function ChapterView({ chapter, questions, progress, onStartQuiz, onResetChapter, onBack }: Props) {
  const stats = progress.getChapterProgress(chapter.id);
  const accuracy = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;

  // Collect unique point titles for overview
  const points = [...new Set(questions.map(q => q.pointTitle))].filter(Boolean);

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <button onClick={onBack} className="text-text-muted hover:text-text-primary text-sm mb-4 transition-colors">
        ← 返回仪表盘
      </button>

      <div className="bg-bg-secondary border border-border-primary rounded-lg p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-medium text-text-primary">{chapter.title}</h1>
          {stats.total > 0 && (
            <span className={`text-sm px-3 py-1 rounded-full ${accuracy === 100 ? 'bg-success-bg text-success' : 'bg-warning-bg text-warning'}`}>
              {accuracy}% · {stats.correct}/{stats.total}
            </span>
          )}
        </div>

        {/* Chapter overview */}
        <div className="space-y-4 text-sm text-text-secondary leading-relaxed">
          <div>
            <h3 className="text-text-primary font-medium mb-2">📋 考点概览</h3>
            <div className="grid grid-cols-2 gap-2">
              {points.map((pt, i) => (
                <div key={i} className="bg-bg-tertiary rounded px-3 py-1.5 text-xs">
                  {pt}
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-6">
            <div>
              <span className="text-text-muted">题目数量：</span>
              <span className="text-text-primary">{chapter.questionCount} 道</span>
            </div>
            <div>
              <span className="text-text-muted">已完成：</span>
              <span className="text-text-primary">{stats.total} / {chapter.questionCount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Start quiz button */}
      <button
        onClick={onStartQuiz}
        className="w-full py-4 bg-accent hover:bg-accent-hover text-white rounded-lg font-medium text-lg transition-colors"
      >
        {stats.total > 0 ? '继续做题' : '开始逐题闯关'}
      </button>

      {stats.total > 0 && (
        <button
          onClick={onResetChapter}
          className="w-full mt-3 py-2 bg-bg-secondary hover:bg-bg-tertiary border border-border-primary text-text-secondary rounded-lg text-sm transition-colors"
        >
          重新做题（覆盖进度）
        </button>
      )}
    </div>
  );
}
