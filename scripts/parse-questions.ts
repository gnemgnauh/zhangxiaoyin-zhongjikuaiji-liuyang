import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TEXT_DIR = path.resolve(__dirname, '../../_text');
const OUTPUT = path.resolve(__dirname, '../src/data/questions.json');

interface RawQuestion {
  id: string;
  chapterId: number;
  chapterTitle: string;
  pointTitle: string;
  difficulty: '易' | '中' | '难';
  type: 'single' | 'judge' | 'multi';
  stem: string;
  options: string[];
  answer: string;
  analysis: string;
}

function pad(n: number) { return String(n).padStart(2, '0'); }
const OPT_RE = /^([A-D])[.．、]/;

function parseChapter(filePath: string, chapterId: number): RawQuestion[] {
  const raw = fs.readFileSync(filePath, 'utf-8');
  const lines = raw.split(/\r?\n/);
  const questions: RawQuestion[] = [];
  let currentSection = '';
  let currentPoint = '';
  let currentDifficulty: '易' | '中' | '难' = '中';

  // Scan forward through all lines, tracking context
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i].trim();

    // Track section context
    if (/(?:第一节|第二节|第三节|第四节|第五节|第六节)/.test(l)) currentSection = l;
    if (/^0\d/.test(l)) currentPoint = l;
    if (/（易）/.test(l)) currentDifficulty = '易';
    if (/（中）/.test(l) && !/（中）/.test(l.replace(/（中）/, ''))) currentDifficulty = '中';
    if (/（难）/.test(l)) currentDifficulty = '难';

    // Check if this line looks like a question stem (has （　　） or ends with ？）
    const isQuestionStem = /（[\s　]*）/.test(l);

    if (!isQuestionStem) continue;

    // Skip if it's clearly part of a table or non-question
    if (/^项目\s*\|/.test(l)) continue;
    if (/^类型\s*\|/.test(l)) continue;

    // Look ahead for 【答案】within 25 lines
    let ansLine = -1;
    let options: string[] = [];
    for (let j = i + 1; j < Math.min(i + 25, lines.length); j++) {
      const nl = lines[j].trim();
      if (/^【答案】/.test(nl)) { ansLine = j; break; }
      // Collect options
      const optMatch = nl.match(OPT_RE);
      if (optMatch) {
        options.push(nl);
        continue;
      }
      // If non-option, non-empty, non-blank between stem and possible answer area — might still be part of stem
      if (nl && options.length === 0 && !/^【解析】/.test(nl) && !/^第[一二三四五六七八九十]+节/.test(nl)) {
        // multi-line stem
        continue;
      }
    }

    if (ansLine < 0) continue; // no answer found, not a real question

    const answerMatch = lines[ansLine].match(/^【答案】(.*)/);
    if (!answerMatch) continue;
    const rawAnswer = answerMatch[1].trim();

    // Determine type
    let type: 'single' | 'judge' | 'multi' = 'single';
    if (rawAnswer === '√' || rawAnswer === '×') {
      type = 'judge';
      options = [];
    } else if (/^[A-D]{2,}$/.test(rawAnswer)) {
      type = 'multi';
    }

    // Find analysis after answer (only if 【解析】appears before next question)
    let analysis = '';
    for (let j = ansLine + 1; j < Math.min(ansLine + 15, lines.length); j++) {
      // Stop if we hit another answer or question before 【解析】
      if (/^【答案】/.test(lines[j])) break;
      if (/（[\s　]*）/.test(lines[j])) break;  // next question stem
      if (/^(第[一二三四五六七八九十]+节|应试摘要|涨分技巧|提示|白话原理|项目\s*\|)/.test(lines[j])) break;
      if (/^【解析】/.test(lines[j])) {
        const parseStart = lines[j].replace(/^【解析】/, '').trim();
        const parts: string[] = parseStart ? [parseStart] : [];
        for (let k = j + 1; k < Math.min(j + 8, lines.length); k++) {
          const lk = lines[k].trim();
          if (!lk) break;
          if (/^【答案】/.test(lk)) break;
          if (/（[\s　]*）/.test(lk)) break;  // next question stem
          if (/^(第[一二三四五六七八九十]+节|应试摘要|涨分技巧|提示|白话原理|项目\s*\|)/.test(lk)) break;
          parts.push(lk);
        }
        analysis = parts.join(' ').trim();
        break;
      }
    }

    // Clean stem: take the line at i as base, also include the immediately preceding line if it's the same point header
    let stemLine = lines[i].trim().replace(/^[\s　]+/, '');

    // Remove preceding context markers that got included
    // e.g., "5.实质重于形式【5年热点】" before the actual stem should be part of the context, not the question
    // Check if the line BEFORE i is a title/context line that looks like context
    if (i > 0) {
      const prev = lines[i - 1].trim();
      // If previous line is a section number like "5.xxx" or "02 xxx", keep it as part of stem heading
      if (/^\d+[.．、]/.test(prev) && prev.length < 80) {
        // This is likely a sub-section header, include it
        stemLine = prev + '\n' + stemLine;
      }
    }

    // Clean up stem: remove excessive leading markers
    stemLine = stemLine.replace(/^(应试摘要|涨分技巧|提示|白话原理)\s*/g, '').trim();

    if (stemLine.length < 5) continue;

    // Skip past this question
    i = ansLine + (analysis ? 1 : 0);

    const id = `ch${pad(chapterId)}-q${pad(questions.length + 1)}`;
    questions.push({
      id,
      chapterId,
      chapterTitle: '',
      pointTitle: currentPoint || currentSection,
      difficulty: currentDifficulty,
      type,
      stem: stemLine,
      options,
      answer: rawAnswer,
      analysis,
    });
  }

  return questions;
}

function main() {
  const all: RawQuestion[] = [];
  const chapterTitles: Record<number, string> = {
    1: '第一章 总论', 2: '第二章 存货', 3: '第三章 固定资产',
    4: '第四章 无形资产', 5: '第五章 投资性房地产',
    6: '第六章 长期股权投资和合营安排', 7: '第七章 资产减值',
    8: '第八章 金融资产和金融负债', 9: '第九章 职工薪酬',
    10: '第十章 股份支付', 11: '第十一章 借款费用',
    12: '第十二章 或有事项', 13: '第十三章 收入',
    14: '第十四章 政府补助', 15: '第十五章 非货币性资产交换',
    16: '第十六章 债务重组', 17: '第十七章 所得税',
    18: '第十八章 外币折算', 19: '第十九章 租赁',
    20: '第二十章 持有待售的非流动资产、处置组和终止经营',
    21: '第二十一章 企业合并与合并财务报表',
    22: '第二十二章 会计政策、会计估计变更和差错更正',
    23: '第二十三章 资产负债表日后事项',
    24: '第二十四章 政府会计',
    25: '第二十五章 民间非营利组织会计',
  };

  for (let ch = 1; ch <= 25; ch++) {
    const files = fs.readdirSync(TEXT_DIR);
    const found = files.find(f => f.startsWith(pad(ch)));
    if (found) {
      console.log(`Parsing: ${found}`);
      const qs = parseChapter(path.join(TEXT_DIR, found), ch);
      qs.forEach(q => { q.chapterTitle = chapterTitles[ch] || ''; });
      all.push(...qs);
      console.log(`  -> ${qs.length} questions extracted`);
    }
  }

  fs.writeFileSync(OUTPUT, JSON.stringify(all, null, 2), 'utf-8');
  console.log(`\nTotal: ${all.length} questions written to ${OUTPUT}`);
}

main();
