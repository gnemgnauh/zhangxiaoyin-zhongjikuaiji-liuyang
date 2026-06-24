import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const INPUT = path.resolve(__dirname, '../src/data/questions.json');
const OUTPUT = INPUT;

interface Question {
  id: string;
  chapterId: number;
  chapterTitle: string;
  pointTitle: string;
  difficulty: string;
  type: string;
  stem: string;
  options: string[];
  answer: string;
  analysis: string;
  weakPointTags: string[];
}

// Tag mapping: keyword patterns -> tag IDs
const TAG_RULES: { id: string; keywords: RegExp[] }[] = [
  {
    id: 'beidi',
    keywords: [
      /跌价准备/, /累计折旧/, /累计摊销/, /坏账准备/, /减值准备/,
      /未确认融资费用/, /未实现融资收益/, /备抵/, /存货跌价/,
      /固定资产减值/, /无形资产减值/, /库存股/, /注销库存股/,
      /应交税费.(进项|销项)/, /进项税额/, /销项税额/,
      /预付账款/, /应付债券/, /资本公积转增/,
    ],
  },
  {
    id: 'mianzhi',
    keywords: [
      /账面余额/, /账面价值/, /账面净值/, /摊余成本/, /入账价值/,
      /初始计量/, /初始入账/, /原值/, /成本计量/,
    ],
  },
  {
    id: 'shuifei',
    keywords: [
      /关税/, /增值税/, /消费税/, /不可抵扣/, /运费/, /保险费/,
      /维修费/, /装卸费/, /专业人员服务费/, /安装费/, /运输费/,
      /资本化/, /费用化/, /计入.*成本/, /不计入.*成本/,
      /委托加工/, /一般纳税人/, /小规模纳税人/,
    ],
  },
  {
    id: 'zhejiu',
    keywords: [
      /双倍余额/, /年数总和/, /折旧率/, /残值/, /折旧方法/,
      /年限平均法/, /工作量法/, /加速折旧/, /预计使用年限/,
      /预计净残值/, /折旧额/, /应计折旧/,
    ],
  },
  {
    id: 'chuzhi',
    keywords: [
      /资产处置损益/, /营业外收入/, /营业外支出/, /报废/, /毁损/,
      /出售/, /处置/, /转让/, /丧失功能/, /终止确认/,
    ],
  },
  {
    id: 'gongyun',
    keywords: [
      /公允价值/, /其他综合收益/, /OCI/, /留存收益/, /成本模式/,
      /公允价值模式/, /投资性房地产.*转换/, /非投.*公允/,
      /成本.*公允/, /模式变更/,
    ],
  },
  {
    id: 'tancheng',
    keywords: [
      /摊余/, /实际利率/, /现值/, /终值/, /年金/, /复利/,
      /折现/, /弃置费用/, /分期付款/, /长期应付款/,
      /未确认融资费用.*摊销/, /利息费用/, /财务费用/,
      /实际利息/, /名义利息/,
    ],
  },
];

function tagQuestion(q: Question): string[] {
  const text = [q.stem, q.analysis, q.pointTitle, ...(q.options || [])].join(' ');
  const tags: string[] = [];
  for (const rule of TAG_RULES) {
    if (rule.keywords.some(kw => kw.test(text))) {
      tags.push(rule.id);
    }
  }
  return tags;
}

function main() {
  const questions: Question[] = JSON.parse(fs.readFileSync(INPUT, 'utf-8'));
  let tagged = 0;
  for (const q of questions) {
    q.weakPointTags = tagQuestion(q);
    if (q.weakPointTags.length > 0) tagged++;
  }

  fs.writeFileSync(OUTPUT, JSON.stringify(questions, null, 2), 'utf-8');
  console.log(`Tagged: ${tagged}/${questions.length} (${Math.round(tagged / questions.length * 100)}%)`);

  // Show per-tag counts
  const counts: Record<string, number> = {};
  for (const q of questions) {
    for (const t of q.weakPointTags) {
      counts[t] = (counts[t] || 0) + 1;
    }
  }
  for (const [k, v] of Object.entries(counts).sort(([,a], [,b]) => b - a)) {
    console.log(`  ${k}: ${v}`);
  }
}

main();
