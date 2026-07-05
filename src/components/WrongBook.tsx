import { useState } from 'react';
import type { Question } from '../types';
import { CHAPTER_META } from '../types';

interface Props {
  progress: ReturnType<typeof import('../hooks/useProgress').useProgress>;
  allQuestions: Question[];
  onBack: () => void;
}

type Mode = 'browse' | 'quiz' | 'done';
type Phase = 'answering' | 'reviewing';

export default function WrongBook({ progress, allQuestions, onBack }: Props) {
  const wrongIds = progress.progress.wrongQuestionIds;
  const wrongQuestions = allQuestions.filter(q => wrongIds.includes(q.id));

  // ── Quiz mode state ──
  const [mode, setMode] = useState<Mode>('browse');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('answering');
  const [userAnswer, setUserAnswer] = useState<string | null>(null);
  const [multiAnswers, setMultiAnswers] = useState<Set<string>>(new Set());
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [quizWrong, setQuizWrong] = useState(0);

  const startQuiz = () => {
    setMode('quiz');
    setQuestionIndex(0);
    setPhase('answering');
    setUserAnswer(null);
    setMultiAnswers(new Set());
    setQuizCorrect(0);
    setQuizWrong(0);
  };

  const question = mode === 'quiz' ? wrongQuestions[questionIndex] : null;
  const isLast = questionIndex >= wrongQuestions.length - 1;

  const submitAnswer = (answer: string) => {
    if (!question || phase !== 'answering') return;
    setUserAnswer(answer);
    const isCorrect = answer.trim().toUpperCase() === question.answer.trim().toUpperCase();
    if (isCorrect) {
      setQuizCorrect(c => c + 1);
    } else {
      setQuizWrong(c => c + 1);
    }
    // Record to progress so wrong-book gets updated
    progress.recordAnswer(question.id, question.chapterId, answer, question.answer);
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

  const goNext = () => {
    if (isLast) {
      setMode('done');
    } else {
      setQuestionIndex(i => i + 1);
      setPhase('answering');
      setUserAnswer(null);
      setMultiAnswers(new Set());
    }
  };

  // ── Browse mode (original view) ──
  if (mode === 'browse') {
    return (
      <div className="max-w-3xl mx-auto">
        <button onClick={onBack} className="text-text-muted hover:text-text-primary text-sm mb-4 transition-colors">
          ← 返回仪表盘
        </button>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-medium text-text-primary" style={{ fontFamily: 'var(--font-serif)' }}>📝 错题本</h1>
          {wrongQuestions.length > 0 && (
            <button
              onClick={startQuiz}
              className="px-5 py-2.5 bg-accent text-white rounded-lg hover:bg-accent-hover transition-colors font-medium text-sm"
            >
              重新练习 ({wrongQuestions.length} 题)
            </button>
          )}
        </div>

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

  // ── Quiz finished ──
  if (mode === 'done') {
    const total = quizCorrect + quizWrong;
    const acc = total > 0 ? Math.round((quizCorrect / total) * 100) : 0;
    return (
      <div className="max-w-xl mx-auto text-center py-12">
        <div className="text-5xl mb-4">{acc >= 80 ? '🎉' : acc >= 50 ? '💪' : '📚'}</div>
        <h2 className="text-2xl font-medium text-text-primary mb-2" style={{ fontFamily: 'var(--font-serif)' }}>错题练习完成</h2>
        <div className="text-text-secondary mb-2">正确率 {acc}%</div>
        <div className="flex justify-center gap-6 text-sm mb-8">
          <span className="text-success">{quizCorrect} 道正确</span>
          <span className="text-danger">{quizWrong} 道仍错误</span>
        </div>
        <div className="flex gap-3 justify-center">
          <button onClick={() => { setMode('browse'); }} className="px-5 py-2 bg-bg-secondary border border-border-primary text-text-primary rounded-lg hover:bg-bg-tertiary transition-colors text-sm">
            返回错题本
          </button>
          <button onClick={startQuiz} className="px-5 py-2 bg-accent text-white rounded-lg hover:bg-accent-hover transition-colors text-sm">
            再练一次
          </button>
        </div>
      </div>
    );
  }

  // ── Quiz mode ──
  if (!question) return null;
  const isCorrect = userAnswer
    ? userAnswer.trim().toUpperCase() === question.answer.trim().toUpperCase()
    : false;
  const ch = CHAPTER_META.find(c => c.id === question.chapterId);

  return (
    <div className="max-w-2xl mx-auto">
      {/* Top bar */}
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={() => setMode('browse')}
          className="text-text-muted hover:text-text-primary text-sm transition-colors"
        >
          ← 退出练习
        </button>
        <span className="text-xs text-text-muted">{ch?.shortTitle}</span>
        <span className="text-sm text-text-muted">{questionIndex + 1} / {wrongQuestions.length}</span>
      </div>

      {/* Progress bar */}
      <div className="h-1 bg-bg-tertiary rounded-full mb-5 overflow-hidden">
        <div
          className="h-full bg-accent rounded-full transition-all duration-300"
          style={{ width: ((questionIndex + (phase === 'reviewing' ? 1 : 0)) / wrongQuestions.length * 100) + '%' }}
        />
      </div>

      {/* Question card */}
      <div className="bg-bg-secondary border border-border-primary rounded-lg p-5">
        {/* Meta tags */}
        <div className="flex gap-2 mb-3">
          <span className={`text-xs px-2 py-0.5 rounded ${
            question.difficulty === '易' ? 'bg-success-bg text-success' :
            question.difficulty === '难' ? 'bg-danger-bg text-danger' :
            'bg-warning-bg text-warning'
          }`}>
            {question.difficulty === '易' ? '简单' : question.difficulty === '难' ? '困难' : '中等'}
          </span>
          <span className="text-xs px-2 py-0.5 rounded bg-info-bg text-info">
            {question.type === 'judge' ? '判断题' : question.type === 'multi' ? '多选题' : '单选题'}
          </span>
          <span className="text-xs px-2 py-0.5 rounded bg-danger-bg text-danger">错题重练</span>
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
              <button
                key={i}
                disabled={phase === 'reviewing'}
                onClick={() => {
                  if (phase !== 'answering') return;
                  question.type === 'multi' ? toggleMulti(letter) : submitAnswer(letter);
                }}
                className={`w-full text-left px-4 py-2.5 rounded-lg transition-colors ${optClass} ${phase === 'answering' ? 'cursor-pointer hover:border-border-accent' : 'cursor-default'}`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {/* Judge buttons */}
        {question.type === 'judge' && (
          <div className="flex gap-3 mt-4">
            <button
              disabled={phase === 'reviewing'}
              onClick={() => submitAnswer('√')}
              className={`flex-1 py-2.5 rounded-lg font-medium transition-colors ${
                phase === 'reviewing' && question.answer === '√'
                  ? 'bg-success-bg text-success border border-success/50'
                  : phase === 'reviewing' && userAnswer === '√'
                  ? 'bg-danger-bg text-danger border border-danger/50'
                  : 'bg-bg-tertiary border border-border-primary text-text-secondary hover:border-border-accent'
              }`}
            >
              正确 ✓
            </button>
            <button
              disabled={phase === 'reviewing'}
              onClick={() => submitAnswer('×')}
              className={`flex-1 py-2.5 rounded-lg font-medium transition-colors ${
                phase === 'reviewing' && question.answer === '×'
                  ? 'bg-success-bg text-success border border-success/50'
                  : phase === 'reviewing' && userAnswer === '×'
                  ? 'bg-danger-bg text-danger border border-danger/50'
                  : 'bg-bg-tertiary border border-border-primary text-text-secondary hover:border-border-accent'
              }`}
            >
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
              <button onClick={goNext} className="w-full py-2 bg-accent hover:bg-accent-hover text-white rounded-lg transition-colors font-medium">
                {isLast ? '查看结果 →' : '下一题 →'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
