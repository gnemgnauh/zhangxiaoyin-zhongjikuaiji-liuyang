export interface Question {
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
  weakPointTags: string[];
}

export interface Chapter {
  id: number;
  title: string;
  shortTitle: string;
  questionCount: number;
}

export interface UserProgress {
  completedQuestionIds: string[];
  wrongQuestionIds: string[];
  chapterStats: Record<number, { correct: number; total: number }>;
  userWeakPoints: Record<string, number>;
}

export interface QuizState {
  questionIndex: number;
  userAnswer: string | null;
  revealed: boolean;
}

export const CHAPTER_META: Chapter[] = [
  { id: 1, title: '第一章 总论', shortTitle: '总论', questionCount: 15 },
  { id: 2, title: '第二章 存货', shortTitle: '存货', questionCount: 15 },
  { id: 3, title: '第三章 固定资产', shortTitle: '固定资产', questionCount: 18 },
  { id: 4, title: '第四章 无形资产', shortTitle: '无形资产', questionCount: 12 },
  { id: 5, title: '第五章 投资性房地产', shortTitle: '投资性房地产', questionCount: 17 },
  { id: 6, title: '第六章 长期股权投资和合营安排', shortTitle: '长期股权投资', questionCount: 21 },
  { id: 7, title: '第七章 资产减值', shortTitle: '资产减值', questionCount: 12 },
  { id: 8, title: '第八章 金融资产和金融负债', shortTitle: '金融资产', questionCount: 22 },
  { id: 9, title: '第九章 职工薪酬', shortTitle: '职工薪酬', questionCount: 19 },
  { id: 10, title: '第十章 股份支付', shortTitle: '股份支付', questionCount: 16 },
  { id: 11, title: '第十一章 借款费用', shortTitle: '借款费用', questionCount: 13 },
  { id: 12, title: '第十二章 或有事项', shortTitle: '或有事项', questionCount: 20 },
  { id: 13, title: '第十三章 收入', shortTitle: '收入', questionCount: 26 },
  { id: 14, title: '第十四章 政府补助', shortTitle: '政府补助', questionCount: 16 },
  { id: 15, title: '第十五章 非货币性资产交换', shortTitle: '非货币性资产交换', questionCount: 8 },
  { id: 16, title: '第十六章 债务重组', shortTitle: '债务重组', questionCount: 8 },
  { id: 17, title: '第十七章 所得税', shortTitle: '所得税', questionCount: 19 },
  { id: 18, title: '第十八章 外币折算', shortTitle: '外币折算', questionCount: 14 },
  { id: 19, title: '第十九章 租赁', shortTitle: '租赁', questionCount: 17 },
  { id: 20, title: '第二十章 持有待售', shortTitle: '持有待售', questionCount: 13 },
  { id: 21, title: '第二十一章 企业合并与合并财务报表', shortTitle: '合并报表', questionCount: 16 },
  { id: 22, title: '第二十二章 会计政策变更', shortTitle: '会计政策变更', questionCount: 17 },
  { id: 23, title: '第二十三章 资产负债表日后事项', shortTitle: '日后事项', questionCount: 10 },
  { id: 24, title: '第二十四章 政府会计', shortTitle: '政府会计', questionCount: 23 },
  { id: 25, title: '第二十五章 民间非营利组织会计', shortTitle: '非营利组织会计', questionCount: 11 },
];

export const PREBUILT_WEAK_POINTS: { id: string; title: string; description: string }[] = [
  { id: 'beidi', title: '备抵科目借贷方向混淆', description: '存货跌价准备、累计折旧、未确认融资费用等科目的借贷方向判断' },
  { id: 'mianzhi', title: '账面余额 vs 账面价值混淆', description: '存货、固定资产、长期应付款的账面余额与账面价值的区分' },
  { id: 'shuifei', title: '税费资本化 vs 费用化判断', description: '预付维修费、委托加工消费税、关税等是否计入资产成本' },
  { id: 'zhejiu', title: '加速折旧方法计算', description: '双倍余额递减法 vs 年数总和法，残值扣除时机' },
  { id: 'chuzhi', title: '处置损益去向判断', description: '出售→资产处置损益 vs 报废→营业外收支' },
  { id: 'gongyun', title: '公允价值模式下特殊处理', description: '非投转公允投、成本转公允模式的差额处理' },
  { id: 'tancheng', title: '实际利率法和摊余成本', description: '弃置费用利息递增 vs 分期付款利息递减' },
];
