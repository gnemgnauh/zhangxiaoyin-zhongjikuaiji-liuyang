import { useState, useRef, useEffect, type ReactNode } from 'react';
import type { Question } from '../types';
import { PREBUILT_WEAK_POINTS } from '../types';
import { useChat } from '../hooks/useChat';

interface Props {
  question: Question | null;
  userWeakPoints: Record<string, number>;
  compact?: boolean;
}

function formatMessage(text: string): ReactNode[] {
  const lines = text.split('\n');
  const nodes: ReactNode[] = [];
  let key = 0;
  let inJournal = false;
  let journalLines: string[] = [];

  const flushJournal = () => {
    if (journalLines.length > 0) {
      nodes.push(
        <div key={key++} className="font-mono text-xs bg-bg-hover/50 rounded px-3 py-2 my-1.5 leading-relaxed whitespace-pre-wrap">
          {journalLines.join('\n')}
        </div>
      );
      journalLines = [];
    }
    inJournal = false;
  };

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i].replace(/\*\*(.+?)\*\*/g, '$1');

    if (line.trim() === '') {
      flushJournal();
      nodes.push(<div key={key++} className="h-1.5" />);
      continue;
    }

    if (/[借贷]\s*[：:]/.test(line) && /^\s/.test(line)) {
      inJournal = true;
      journalLines.push(line);
      continue;
    }
    if (inJournal && /^\s{2,}/.test(line)) { journalLines.push(line); continue; }
    if (inJournal) flushJournal();

    if (/^第[一二三四五六七八九十\d]+步[：:]/.test(line)) {
      nodes.push(<div key={key++} className="text-accent font-medium text-sm mt-1.5 mb-0.5">{line}</div>);
      continue;
    }

    if (/^[一二三四五六七八九十]、/.test(line)) {
      flushJournal();
      nodes.push(<div key={key++} className="text-text-primary font-medium text-sm mt-2.5 mb-1 border-l-2 border-accent pl-2">{line}</div>);
      continue;
    }

    if (line.includes('→') || line.includes('——')) {
      nodes.push(<div key={key++} className="text-xs text-text-secondary px-2 py-1 my-0.5 bg-bg-hover/30 rounded leading-relaxed">{line}</div>);
      continue;
    }

    nodes.push(<div key={key++} className="text-sm text-text-secondary leading-relaxed">{line}</div>);
  }
  flushJournal();
  return nodes;
}

export default function ChatPanel({ question, userWeakPoints, compact }: Props) {
  const [input, setInput] = useState('');
  const { apiKey, messages, sendMessage, clearMessages, loading, stopGeneration, ready } = useChat();
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const userWeakLabels = Object.entries(userWeakPoints)
    .sort(([, a], [, b]) => b - a).slice(0, 3)
    .map(([tag]) => PREBUILT_WEAK_POINTS.find(w => w.id === tag)?.title).filter(Boolean).join('、');

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const msg = input.trim();
    setInput('');
    setError(null);
    const err = await sendMessage(msg, {
      chapterId: question?.chapterId, chapterTitle: question?.chapterTitle,
      questionStem: question?.stem, questionAnalysis: question?.analysis,
      userWeakPoints: userWeakLabels || undefined,
    });
    if (err) setError(err);
  };

  const h = compact ? 'h-full' : '';

  return (
    <div className={`${h} flex flex-col bg-bg-secondary`}>
      <div className="flex items-center justify-between px-3 py-2 border-b border-border-primary bg-bg-tertiary flex-shrink-0">
        <div className="flex items-center gap-1.5 text-xs text-text-primary">
          <span>🤖</span>
          <span className="font-medium">AI 答疑</span>
          {!ready && <span className="text-text-muted">加载中...</span>}
          {ready && <span className="text-success text-[10px]">教材就绪</span>}
        </div>
        <div className="flex items-center gap-1">
          {messages.length > 0 && (
            <button onClick={clearMessages} className="text-xs text-text-muted hover:text-text-primary px-1.5 py-0.5 rounded transition-colors" title="清空对话">🗑</button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1.5">
        {messages.length === 0 && (
          <div className="text-[11px] text-text-muted text-center py-6">
            <p>对题目有疑问？直接问我</p>
            {!apiKey && <p className="mt-1">请先在首页设置 API Key</p>}
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[95%] rounded-lg px-3 py-2 ${
              msg.role === 'user' ? 'bg-accent-bg' : 'bg-bg-tertiary'
            }`}>
              {msg.role === 'user'
                ? <div className="text-sm text-text-primary">{msg.content}</div>
                : <div>{formatMessage(msg.content)}</div>
              }
            </div>
          </div>
        ))}
        {loading && <div className="text-xs text-text-muted px-2">思考中... <button onClick={stopGeneration} className="text-accent hover:underline">停止</button></div>}
        {error && <div className="text-center text-danger text-[11px] py-1">{error}</div>}
        <div ref={bottomRef} />
      </div>

      <div className="px-3 py-2 border-t border-border-primary bg-bg-tertiary flex-shrink-0">
        <div className="flex gap-1.5">
          <input
            value={input} onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
            placeholder={ready ? '输入疑问...' : '加载中...'}
            disabled={!apiKey || loading || !ready}
            className="flex-1 bg-bg-primary border border-border-primary rounded px-2 py-1.5 text-xs text-text-primary placeholder-text-muted outline-none focus:border-border-accent disabled:opacity-50"
          />
          <button
            onClick={handleSend}
            disabled={!apiKey || loading || !input.trim() || !ready}
            className="px-3 py-1.5 bg-accent text-white rounded hover:bg-accent-hover disabled:opacity-40 transition-colors text-xs font-medium"
          >
            发送
          </button>
        </div>
      </div>
    </div>
  );
}
