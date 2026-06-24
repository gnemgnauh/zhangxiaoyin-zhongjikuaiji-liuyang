import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import type { UserProgress } from '../types';

const EMPTY_PROGRESS: UserProgress = {
  completedQuestionIds: [],
  wrongQuestionIds: [],
  chapterStats: {},
  userWeakPoints: {},
};

export function useProgress() {
  const [progress, setProgress] = useLocalStorage<UserProgress>('zhongji-progress', EMPTY_PROGRESS);

  const recordAnswer = useCallback((questionId: string, chapterId: number, userAnswer: string, correctAnswer: string) => {
    setProgress((prev) => {
      const next = { ...prev, wrongQuestionIds: [...prev.wrongQuestionIds] };
      const isCorrect = userAnswer.trim().toUpperCase() === correctAnswer.trim().toUpperCase();
      const isFirstTime = !prev.completedQuestionIds.includes(questionId);

      if (isFirstTime) {
        next.completedQuestionIds = [...prev.completedQuestionIds, questionId];
      }

      // Update wrong list: remove if now correct, add if wrong
      if (isCorrect) {
        next.wrongQuestionIds = next.wrongQuestionIds.filter(id => id !== questionId);
      } else if (!next.wrongQuestionIds.includes(questionId)) {
        next.wrongQuestionIds.push(questionId);
      }

      // Only increment stats on first attempt
      const cs = prev.chapterStats[chapterId] || { correct: 0, total: 0 };
      if (isFirstTime) {
        next.chapterStats = {
          ...prev.chapterStats,
          [chapterId]: { correct: cs.correct + (isCorrect ? 1 : 0), total: cs.total + 1 },
        };
      } else {
        // Update correct count if re-answer changed correctness
        const prevWasWrong = prev.wrongQuestionIds.includes(questionId);
        const currIsWrong = !isCorrect;
        if (prevWasWrong !== currIsWrong) {
          next.chapterStats = {
            ...prev.chapterStats,
            [chapterId]: {
              correct: cs.correct + (prevWasWrong ? 1 : -1),
              total: cs.total,
            },
          };
        }
      }

      return next;
    });
  }, [setProgress]);

  const addWeakPoint = useCallback((tagId: string) => {
    setProgress((prev) => ({
      ...prev,
      userWeakPoints: {
        ...prev.userWeakPoints,
        [tagId]: (prev.userWeakPoints[tagId] || 0) + 1,
      },
    }));
  }, [setProgress]);

  const resetProgress = useCallback(() => {
    setProgress({ ...EMPTY_PROGRESS });
  }, [setProgress]);

  const resetChapterProgress = useCallback((chapterId: number) => {
    setProgress((prev) => ({
      ...prev,
      chapterStats: { ...prev.chapterStats, [chapterId]: { correct: 0, total: 0 } },
    }));
  }, [setProgress]);

  const getChapterProgress = useCallback((chapterId: number) => {
    return progress.chapterStats[chapterId] || { correct: 0, total: 0 };
  }, [progress]);

  const isCompleted = useCallback((questionId: string) => {
    return progress.completedQuestionIds.includes(questionId);
  }, [progress]);

  const isWrong = useCallback((questionId: string) => {
    return progress.wrongQuestionIds.includes(questionId);
  }, [progress]);

  const totalStats = {
    completed: progress.completedQuestionIds.length,
    wrong: progress.wrongQuestionIds.length,
    correct: progress.completedQuestionIds.length - progress.wrongQuestionIds.length,
  };

  return {
    progress,
    recordAnswer,
    addWeakPoint,
    resetProgress,
    resetChapterProgress,
    getChapterProgress,
    isCompleted,
    isWrong,
    totalStats,
  };
}
