import { useState, useCallback, useRef, useEffect } from 'react';
import { useLocalStorage } from './useLocalStorage';
import aiSkillPrompt from '../data/ai-skill.md?raw';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

// Pre-load all chapter texts once at module level
let allChaptersText = '';
let chaptersLoaded = false;

async function loadAllChapters() {
  if (chaptersLoaded) return;
  const files = import.meta.glob('../data/chapters/*.txt', { query: '?raw', import: 'default' });
  const entries = Object.entries(files);
  // Sort by filename
  entries.sort(([a], [b]) => a.localeCompare(b));
  const texts: string[] = [];
  for (const [, loader] of entries) {
    try {
      const text = await (loader as () => Promise<string>)();
      texts.push(text);
    } catch {}
  }
  allChaptersText = texts.join('\n\n========== 下一章 ==========\n\n');
  chaptersLoaded = true;
}

function getChapterText(chapterId: number): string {
  if (!allChaptersText) return '';
  // Extract the relevant chapter section from the full text
  const marker = `第${['一','二','三','四','五','六','七','八','九','十',
    '十一','十二','十三','十四','十五','十六','十七','十八','十九','二十',
    '二十一','二十二','二十三','二十四','二十五'][chapterId - 1]}章`;
  const escapedMarker = marker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(escapedMarker + '[\\s\\S]*?(?=第[一二三四五六七八九十]+章|$)', 'g');
  const match = allChaptersText.match(regex);
  const found = match?.find(m => m.includes(marker));
  if (found) {
    return found.length > 10000 ? found.slice(0, 10000) + '\n\n[... 内容截断 ...]' : found;
  }
  return '';
}

export function useChat() {
  const [apiKey, setApiKey] = useLocalStorage('zhongji-api-key', '');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  // Pre-load all chapters at mount
  useEffect(() => {
    loadAllChapters().then(() => setReady(true));
  }, []);

  const sendMessage = useCallback(async (
    userMessage: string,
    context: {
      chapterId?: number;
      chapterTitle?: string;
      questionStem?: string;
      questionAnalysis?: string;
      userWeakPoints?: string;
    }
  ) => {
    if (!apiKey) return '请先在设置中填写 DeepSeek API Key';
    if (!ready) return '教材数据加载中，请稍候...';

    const chapterText = context.chapterId ? getChapterText(context.chapterId) : '';

    const userWeakText = context.userWeakPoints || '';
    const contextOverlay = [
      `学生正在做「${context.chapterTitle || '未知章节'}」的题目。`,
      context.questionStem ? `当前题目：${context.questionStem}` : '',
      context.questionAnalysis ? `题目解析：${context.questionAnalysis}` : '',
      userWeakText ? `学生最近的薄弱点：${userWeakText}。注意这些方面。` : '',
      '',
      '以下是当前章节的教材原文，你所有回答必须以教材内容为首要依据：',
      chapterText || '（获取教材失败）',
    ].filter(Boolean).join('\n');

    const fullSystemPrompt = aiSkillPrompt + '\n\n' + contextOverlay;

    const newMessages: ChatMessage[] = [
      ...messages,
      { role: 'user', content: userMessage },
    ];

    setMessages(newMessages);
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch('https://api.deepseek.com/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: [
            { role: 'system', content: fullSystemPrompt },
            ...newMessages.map(m => ({ role: m.role, content: m.content })),
          ],
          temperature: 0.7,
          max_tokens: 8192,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const err = await res.text().catch(() => '');
        throw new Error(err || `API 错误 ${res.status}`);
      }

      const data = await res.json();
      const reply = data.choices?.[0]?.message?.content || '（未收到回复）';

      setMessages([...newMessages, { role: 'assistant', content: reply }]);
      setLoading(false);
      return null;
    } catch (e: any) {
      setLoading(false);
      if (e.name === 'AbortError') return null;
      return e.message || '请求失败，请检查网络或 API Key';
    }
  }, [apiKey, messages, ready]);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  const stopGeneration = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  return {
    apiKey,
    setApiKey,
    messages,
    sendMessage,
    clearMessages,
    loading,
    stopGeneration,
    ready,
  };
}
