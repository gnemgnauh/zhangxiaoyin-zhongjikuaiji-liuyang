import { useState } from 'react';
import type { Chapter, Question } from '../types';
import ChatPanel from './ChatPanel';

interface Props {
  chapter: Chapter;
  questions: Question[];
  progress: ReturnType<typeof import('../hooks/useProgress').useProgress>;
  onBack: () => void;
}

type Phase = 'answering' | 'reviewing' | 'done';

export default function QuizMode({ chapter, questions, progress, onBack }: Props) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('answering');
  const [userAnswer, setUserAnswer] = useState<string | null>(null);
  const [multiAnswers, setMultiAnswers] = useState<Set<string>>(new Set());
  const [showingHint, setShowingHint] = useState(false);

  const question = questions[questionIndex];
  const isLast = questionIndex >= questions.length - 1;
  const isCompleted = progress.isCompleted(question.id);

  const goNext = () => {
    if (isLast) { setPhase('done'); }
    else {
      setQuestionIndex(i => i + 1);
      setPhase('answering');
      setUserAnswer(null);
      setMultiAnswers(new Set());
      setShowingHint(false);
    }
  };

  const submitAnswer = (answer: string) => {
    if (phase !== 'answering') return;
    setUserAnswer(answer);
    progress.recordAnswer(question.id, chapter.id, answer, question.answer);
    if (answer.trim().toUpperCase() !== question.answer.trim().toUpperCase()) {
      for (const tag of question.weakPointTags) { progress.addWeakPoint(tag); }
    }
    setPhase('reviewing');
  };

  const submitMultiAnswer = () => {
    if (multiAnswers.size === 0) return;
    const sorted = [...multiAnswers].sort().join('');
    submitAnswer(sorted);
  };

  const toggleMulti = (opt: string) => {
    if (phase !== 'answering') return;
    setMultiAnswers(prev => {
      const next = new Set(prev);
      if (next.has(opt)) next.delete(opt); else next.add(opt);
      return next;
    });
  };

  const handleSkip = () => { if (phase === 'answering') setShowingHint(true); };

  const isCorrect = userAnswer
    ? userAnswer.trim().toUpperCase() === question.answer.trim().toUpperCase()
    : false;

  if (questions.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-text-secondary mb-4">本章暂无解析题目</p>
        <button onClick={onBack} className="text-accent hover:underline text-sm">返回章节</button>
      </div>
    );
  }

  if (phase === 'done') {
    const stats = progress.getChapterProgress(chapter.id);
    const acc = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
    return (
      <div className="text-center py-16">
        <div className="text-5xl mb-4">{acc >= 80 ? '🎉' : acc >= 60 ? '💪' : '📚'}</div>
        <h2 className="text-2xl font-medium text-text-primary mb-2">本章完成！</h2>
        <div className="text-text-secondary mb-6">正确率 {acc}% · {stats.correct}/{stats.total} 道正确</div>
        <div className="flex gap-3 justify-center">
          <button onClick={onBack} className="px-6 py-2 bg-bg-secondary border border-border-primary text-text-primary rounded-lg hover:bg-bg-tertiary transition-colors">返回章节</button>
          <button onClick={() => { setQuestionIndex(0); setPhase('answering'); setUserAnswer(null); setMultiAnswers(new Set()); }} className="px-6 py-2 bg-accent text-white rounded-lg hover:bg-accent-hover transition-colors">重新练习</button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Top bar */}
      <div className="flex items-center justify-between mb-3 px-1">
        <button onClick={onBack} className="text-text-muted hover:text-text-primary text-sm transition-colors">← 返回</button>
        <span className="text-sm text-text-muted">{chapter.shortTitle}</span>
        <span className="text-sm text-text-muted">{questionIndex + 1}/{questions.length}</span>
      </div>

      {/* Progress bar */}
      <div className="h-1 bg-bg-tertiary rounded-full mb-3 overflow-hidden flex-shrink-0">
        <div className="h-full bg-accent rounded-full transition-all duration-300" style={{ width: ((questionIndex + (phase === 'reviewing' ? 1 : 0)) / questions.length * 100) + '%' }} />
      </div>

      {/* Main split: question left, AI right */}
      <div className="flex-1 flex gap-4 min-h-0">
        {/* ========== LEFT: Question panel ========== */}
        <div className="flex-1 overflow-y-auto min-w-0">
          <div className="bg-bg-secondary border border-border-primary rounded-lg p-5">
            {/* Meta tags */}
            <div className="flex gap-2 mb-3">
              <span className={`text-xs px-2 py-0.5 rounded ${question.difficulty === '易' ? 'bg-success-bg text-success' : question.difficulty === '难' ? 'bg-danger-bg text-danger' : 'bg-warning-bg text-warning'}`}>
                {question.difficulty === '易' ? '简单' : question.difficulty === '难' ? '困难' : '中等'}
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-info-bg text-info">
                {question.type === 'judge' ? '判断题' : question.type === 'multi' ? '多选题' : '单选题'}
              </span>
              {isCompleted && (
                <span className={`text-xs px-2 py-0.5 rounded ${progress.isWrong(question.id) ? 'bg-danger-bg text-danger' : 'bg-success-bg text-success'}`}>
                  {progress.isWrong(question.id) ? '曾答错' : '已掌握'}
                </span>
              )}
            </div>

            {question.pointTitle && <div className="text-xs text-text-muted mb-3">{question.pointTitle}</div>}
            <div className="text-text-primary leading-relaxed mb-5 whitespace-pre-wrap">{question.stem}</div>

            {/* Options */}
            <div className="space-y-2">
              {question.options.map((opt, i) => {
                const letter = opt.charAt(0);
                let optClass = 'border border-border-primary bg-bg-tertiary text-text-secondary';
                if (phase === 'reviewing') {
                  const correctLetters = question.answer.split('');
                  const isCorrectOpt = correctLetters.includes(letter);
                  const userChoseIt = question.type === 'multi' ? multiAnswers.has(letter) : userAnswer === letter;
                  if (isCorrectOpt) optClass = 'border-success/50 bg-success-bg text-success';
                  else if (userChoseIt && !isCorrectOpt) optClass = 'border-danger/50 bg-danger-bg text-danger';
                } else if (question.type === 'multi' && multiAnswers.has(letter)) {
                  optClass = 'border-border-accent bg-accent-bg text-accent';
                } else if (question.type === 'single' && userAnswer === letter) {
                  optClass = 'border-border-accent bg-accent-bg text-accent';
                }
                return (
                  <button key={i} disabled={phase === 'reviewing'} onClick={() => { if (phase !== 'answering') return; question.type === 'multi' ? toggleMulti(letter) : submitAnswer(letter); }}
                    className={`w-full text-left px-4 py-2.5 rounded-lg transition-colors ${optClass} ${phase === 'answering' ? 'cursor-pointer hover:border-border-accent' : 'cursor-default'}`}>
                    {opt}
                  </button>
                );
              })}
            </div>

            {/* Judge buttons */}
            {question.type === 'judge' && (
              <div className="flex gap-3 mt-4">
                <button disabled={phase === 'reviewing'} onClick={() => submitAnswer('√')}
                  className={`flex-1 py-2.5 rounded-lg font-medium transition-colors ${phase === 'reviewing' && question.answer === '√' ? 'bg-success-bg text-success border border-success/50' : phase === 'reviewing' && userAnswer === '√' ? 'bg-danger-bg text-danger border border-danger/50' : 'bg-bg-tertiary border border-border-primary text-text-secondary hover:border-border-accent'}`}>
                  正确 ✓
                </button>
                <button disabled={phase === 'reviewing'} onClick={() => submitAnswer('×')}
                  className={`flex-1 py-2.5 rounded-lg font-medium transition-colors ${phase === 'reviewing' && question.answer === '×' ? 'bg-success-bg text-success border border-success/50' : phase === 'reviewing' && userAnswer === '×' ? 'bg-danger-bg text-danger border border-danger/50' : 'bg-bg-tertiary border border-border-primary text-text-secondary hover:border-border-accent'}`}>
                  错误 ✗
                </button>
              </div>
            )}

            {/* Multi submit button */}
            {question.type === 'multi' && phase === 'answering' && multiAnswers.size > 0 && (
              <button onClick={submitMultiAnswer} className="mt-3 w-full py-2 bg-accent text-white rounded-lg hover:bg-accent-hover transition-colors font-medium">
                确认提交 ({multiAnswers.size} 个选项)
              </button>
            )}

            {/* Hint */}
            {showingHint && phase === 'answering' && (
              <div className="mt-3 p-3 bg-info-bg border border-info/30 rounded-lg text-sm text-text-secondary">
                <span className="text-info font-medium">提示：</span>这道题考察「{question.pointTitle || '相关考点'}」，建议回顾该知识点后再做判断。
              </div>
            )}

            {/* Skip button */}
            {phase === 'answering' && (
              <button onClick={handleSkip} className="mt-3 w-full py-2 text-text-muted hover:text-text-secondary text-sm transition-colors">
                我不会，给点提示
              </button>
            )}

            {/* Review section */}
            {phase === 'reviewing' && (
              <div className={`mt-4 border rounded-lg p-4 ${isCorrect ? 'border-success/30 bg-success-bg' : 'border-danger/30 bg-danger-bg'}`}>
                <div className={`text-lg font-medium mb-2 ${isCorrect ? 'text-success' : 'text-danger'}`}>
                  {isCorrect ? '✅ 回答正确！' : '❌ 回答错误'}
                </div>
                <div className="text-sm text-text-secondary mb-2">
                  <span className="text-text-muted">正确答案：</span>
                  <span className="text-text-primary font-medium">{question.answer}</span>
                </div>
                {question.analysis && (
                  <div className="text-sm text-text-secondary leading-relaxed border-t border-border-primary pt-2 mt-2">
                    <span className="text-text-muted">解析：</span>{question.analysis}
                  </div>
                )}
                {!isCorrect && (
                  <div className="mt-2 text-sm">
                    <span className="text-text-muted">你的答案：</span>
                    <span className="text-danger">{userAnswer}</span>
                  </div>
                )}
                <div className="mt-3 pt-2 border-t border-border-primary">
                  <p className="text-xs text-text-muted mb-2">还有什么疑问吗？没有的话继续下一题。（可在右侧AI区提问）</p>
                  <button onClick={goNext} className="w-full py-2 bg-accent hover:bg-accent-hover text-white rounded-lg transition-colors font-medium">
                    {isLast ? '完成本章' : '下一题 →'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ========== RIGHT: AI Panel ========== */}
        <div className="w-[420px] flex-shrink-0 border border-border-primary rounded-lg overflow-hidden">
          <ChatPanel
            question={question}
            userWeakPoints={progress.progress.userWeakPoints}
            compact
          />
        </div>
      </div>
    </div>
  );
}
