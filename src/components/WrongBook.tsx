import type { Question } from '../types';
import { CHAPTER_META } from '../types';

interface Props {
  progress: ReturnType<typeof import('../hooks/useProgress').useProgress>;
  allQuestions: Question[];
  onBack: () => void;
}

export default function WrongBook({ progress, allQuestions, onBack }: Props) {
  const wrongIds = progress.progress.wrongQuestionIds;
  const wrongQuestions = allQuestions.filter(q => wrongIds.includes(q.id));

  return (
    <div className="max-w-3xl mx-auto">
      <button onClick={onBack} className="text-text-muted hover:text-text-primary text-sm mb-4 transition-colors">
        ← 返回仪表盘
      </button>
      <h1 className="text-2xl font-medium text-text-primary mb-6">📝 错题本</h1>

      {wrongQuestions.length === 0 ? (
        <div className="bg-bg-secondary border border-border-primary rounded-lg p-12 text-center">
          <p className="text-text-secondary text-lg mb-2">暂无错题</p>
          <p className="text-text-muted text-sm">继续保持！</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-sm text-text-muted">共 {wrongQuestions.length} 道错题</div>
          {wrongQuestions.map(q => {
            const ch = CHAPTER_META.find(c => c.id === q.chapterId);
            return (
              <div key={q.id} className="bg-bg-secondary border border-border-primary rounded-lg p-5">
                <div className="flex gap-2 mb-2">
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    q.difficulty === '易' ? 'bg-success-bg text-success' :
                    q.difficulty === '难' ? 'bg-danger-bg text-danger' :
                    'bg-warning-bg text-warning'
                  }`}>
                    {q.difficulty === '易' ? '简单' : q.difficulty === '难' ? '困难' : '中等'}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded bg-info-bg text-info">
                    {q.type === 'judge' ? '判断' : q.type === 'multi' ? '多选' : '单选'}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded bg-bg-tertiary text-text-muted">
                    {ch?.shortTitle || '第' + q.chapterId + '章'}
                  </span>
                </div>
                <div className="text-text-primary text-sm leading-relaxed mb-3 whitespace-pre-wrap">{q.stem}</div>
                {q.options.length > 0 && (
                  <div className="space-y-1 mb-3">
                    {q.options.map((opt, i) => (
                      <span key={i} className={`block text-xs px-2 py-1 rounded ${
                        q.answer.includes(opt.charAt(0)) ? 'text-success bg-success-bg' : 'text-text-muted'
                      }`}>{opt}</span>
                    ))}
                  </div>
                )}
                <div className="text-sm">
                  <span className="text-text-muted">正确答案：</span>
                  <span className="text-success font-medium">{q.answer}</span>
                </div>
                {q.analysis && (
                  <div className="text-xs text-text-secondary mt-2 leading-relaxed">
                    <span className="text-text-muted">解析：</span>
                    {q.analysis}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
