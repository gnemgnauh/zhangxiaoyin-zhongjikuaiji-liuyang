import { useState } from 'react';
import { CHAPTER_META } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';

interface Props {
  progress: ReturnType<typeof import('../hooks/useProgress').useProgress>;
  onSelectChapter: (id: number) => void;
}

export default function Dashboard({ progress, onSelectChapter }: Props) {
  const { totalStats } = progress;
  const accuracy = totalStats.completed > 0
    ? Math.round((totalStats.correct / totalStats.completed) * 100)
    : 0;

  // Share API key state via the same localStorage key as useChat
  const [apiKey, setApiKey] = useLocalStorage('zhongji-api-key', '');
  const [showKey, setShowKey] = useState(false);
  const hasKey = apiKey.trim().length > 0;

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-medium text-text-primary mb-6" style={{ fontFamily: 'var(--font-serif)' }}>学习仪表盘</h1>

      {/* ── API Key setup card ── */}
      <div className={`border rounded-lg p-5 mb-8 transition-colors ${hasKey ? 'border-success/30 bg-success-bg' : 'border-border-accent bg-accent-bg'}`}>
        <div className="flex items-start gap-4">
          <span className="text-2xl flex-shrink-0">{hasKey ? '🔌' : '🔑'}</span>
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-text-primary mb-1" style={{ fontFamily: 'var(--font-serif)' }}>
              {hasKey ? 'API 已就绪' : '设置 API Key'}
            </h3>
            <p className="text-sm text-text-secondary leading-relaxed mb-3">
              {hasKey
                ? 'AI 答疑功能已激活。开始做题后，右下方的 AI 助手可以帮你解答疑问、讲解原理。'
                : '使用 AI 答疑功能需要 DeepSeek API Key。在下方输入后即可在答题时随时请教 AI 辅导老师。'
              }
            </p>
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <input
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                  className="w-full bg-bg-primary border border-border-primary rounded-md px-3 py-2 text-sm text-text-primary placeholder-text-muted outline-none focus:border-border-accent transition-colors font-mono"
                />
              </div>
              <button
                onClick={() => setShowKey(!showKey)}
                className="px-3 py-2 text-xs text-text-muted hover:text-text-secondary border border-border-primary rounded-md hover:bg-bg-hover transition-colors flex-shrink-0"
                title={showKey ? '隐藏' : '显示'}
              >
                {showKey ? '🙈' : '👁'}
              </button>
            </div>
            {!hasKey && (
              <div className="mt-3 text-xs text-text-muted leading-relaxed">
                <p>💡 <strong>没有 Key？</strong>前往 <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noopener" className="text-accent hover:underline">platform.deepseek.com</a> 注册即可免费获取。新用户通常赠送额度，足够日常使用。</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Overall stats cards */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <StatCard label="总题量" value="398" sub="25 章" />
        <StatCard label="已完成" value={String(totalStats.completed)} sub={Math.round(totalStats.completed / 398 * 100) + '%'} />
        <StatCard label="正确率" value={accuracy + '%'} sub={totalStats.completed > 0 ? '' : '暂无数据'} highlight={accuracy >= 70 ? 'success' : accuracy < 50 ? 'danger' : 'warning'} />
        <StatCard label="错题数" value={String(totalStats.wrong)} sub="待复习" highlight={totalStats.wrong > 0 ? 'danger' : 'success'} />
      </div>

      {/* Chapter progress grid */}
      <h2 className="text-lg font-medium text-text-primary mb-4" style={{ fontFamily: 'var(--font-serif)' }}>章节进度</h2>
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
