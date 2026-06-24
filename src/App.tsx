import { useState, createContext, useContext } from 'react';
import type { Question } from './types';
import { CHAPTER_META } from './types';
import { useProgress } from './hooks/useProgress';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ChapterView from './components/ChapterView';
import QuizMode from './components/QuizMode';
import WeakPoints from './components/WeakPoints';
import WrongBook from './components/WrongBook';
import allQuestions from './data/questions.json';

const questions = allQuestions as Question[];

type Page = 'dashboard' | 'chapter' | 'quiz' | 'weakpoints' | 'wrongbook';

interface AppState {
  page: Page;
  chapterId: number | null;
  setPage: (p: Page) => void;
  setChapter: (id: number) => void;
}

const AppCtx = createContext<AppState>({
  page: 'dashboard',
  chapterId: null,
  setPage: () => {},
  setChapter: () => {},
});

export function useApp() { return useContext(AppCtx); }

export default function App() {
  const [page, setPage] = useState<Page>('dashboard');
  const [chapterId, setChapter] = useState<number | null>(null);
  const progress = useProgress();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const setChapterAndView = (id: number) => {
    setChapter(id);
    setPage('chapter');
  };

  const startQuiz = (id: number) => {
    setChapter(id);
    setPage('quiz');
  };

  const resetAndStartQuiz = (id: number) => {
    progress.resetChapterProgress(id);
    setChapter(id);
    setPage('quiz');
  };

  const chapterQuestions = chapterId
    ? questions.filter(q => q.chapterId === chapterId)
    : [];

  const chapterMeta = chapterId
    ? CHAPTER_META.find(c => c.id === chapterId) || null
    : null;

  return (
    <AppCtx.Provider value={{ page, chapterId, setPage, setChapter: setChapterAndView }}>
      <div className="flex h-full bg-bg-primary text-text-primary">
        {/* Sidebar */}
        <aside
          className={`${sidebarOpen ? 'w-64' : 'w-12'} transition-all duration-200 flex-shrink-0 border-r border-border-primary bg-bg-secondary flex flex-col overflow-hidden`}
        >
          <div className="p-3 border-b border-border-primary flex items-center justify-between">
            {sidebarOpen && (
              <span className="text-sm font-semibold text-text-primary tracking-wide">中级会计 · 题库</span>
            )}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-text-muted hover:text-text-primary transition-colors text-xs px-1"
              title={sidebarOpen ? '收起侧边栏' : '展开侧边栏'}
            >
              {sidebarOpen ? '◀' : '▶'}
            </button>
          </div>
          {sidebarOpen && (
            <Sidebar
              progress={progress}
              currentChapterId={chapterId}
              onSelectChapter={setChapterAndView}
              onDashboard={() => setPage('dashboard')}
              onWeakPoints={() => setPage('weakpoints')}
              onWrongBook={() => setPage('wrongbook')}
            />
          )}
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto p-6">
          {page === 'dashboard' && (
            <Dashboard
              progress={progress}
              onSelectChapter={setChapterAndView}
            />
          )}
          {page === 'chapter' && chapterMeta && (
            <ChapterView
              chapter={chapterMeta}
              questions={chapterQuestions}
              progress={progress}
              onStartQuiz={() => startQuiz(chapterId!)}
              onResetChapter={() => resetAndStartQuiz(chapterId!)}
              onBack={() => setPage('dashboard')}
            />
          )}
          {page === 'quiz' && chapterMeta && (
            <QuizMode
              chapter={chapterMeta}
              questions={chapterQuestions}
              progress={progress}
              onBack={() => { setPage('chapter'); }}
            />
          )}
          {page === 'weakpoints' && (
            <WeakPoints
              progress={progress}
              onBack={() => setPage('dashboard')}
            />
          )}
          {page === 'wrongbook' && (
            <WrongBook
              progress={progress}
              allQuestions={questions}
              onBack={() => setPage('dashboard')}
            />
          )}
        </main>
      </div>
    </AppCtx.Provider>
  );
}
