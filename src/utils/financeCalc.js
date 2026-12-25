// Supply-chain finance reference calculator grounded in verified product parameters:
// - Reference credit limit: ~80% of shipped pending-settlement receivables (no hard cap)
// - Service fee: from 1% of credit limit (paid prior to disbursement)
// - Interest rate: from 8% p.a., calculated daily, 3-month term bullet repayment (renewable upon review)

export const DEFAULT_FINANCE_CALC = {
  defaultPendingRmb: 1000000,
  minPendingRmb: 100000,
  maxPendingRmb: 10000000,
  stepRmb: 50000,
  presets: [200000, 500000, 1000000, 3000000, 5000000],
  advanceRatio: 0.8,
  annualRate: 0.08,
  serviceFeeRate: 0.01,
  termMonths: 3,
};

export function calculateFinanceEstimate(pendingRmb, params = DEFAULT_FINANCE_CALC) {
  const safePending = Math.max(0, Number(pendingRmb) || 0);
  const advanceRatio = Number(params?.advanceRatio ?? DEFAULT_FINANCE_CALC.advanceRatio);
  const annualRate = Number(params?.annualRate ?? DEFAULT_FINANCE_CALC.annualRate);
  const serviceFeeRate = Number(params?.serviceFeeRate ?? DEFAULT_FINANCE_CALC.serviceFeeRate);
  const termMonths = Number(params?.termMonths ?? DEFAULT_FINANCE_CALC.termMonths);

  const estimatedLimit = Math.round(safePending * advanceRatio);
  const serviceFee = Math.round(estimatedLimit * serviceFeeRate);
  const termInterest = Math.round(estimatedLimit * annualRate * (termMonths / 12));
  const dailyInterest = Math.round((estimatedLimit * annualRate) / 365);
  const netDisbursement = Math.max(0, estimatedLimit - serviceFee);
  const totalRepayment = estimatedLimit + termInterest;

  return {
    pendingRmb: safePending,
    estimatedLimit,
    serviceFee,
    termInterest,
    dailyInterest,
    netDisbursement,
    totalRepayment,
    termMonths,
    advanceRatio,
    annualRate,
    serviceFeeRate,
  };
}

export function formatRmb(value) {
  const num = Math.round(Number(value) || 0);
  return `¥${num.toLocaleString('zh-CN')}`;
}

export function formatWan(value) {
  const num = Number(value) || 0;
  if (num >= 10000) {
    const wan = num / 10000;
    const text = Number.isInteger(wan) ? String(wan) : wan.toFixed(1).replace(/\.0$/, '');
    return `${text} 万`;
  }
  return `${Math.round(num).toLocaleString('zh-CN')} 元`;
}

export function buildFinanceInquiryBrief({
  pendingRmb,
  monthlyGmvRmb,
  storeCount,
  checkedItems,
  allCheckItems,
  estimate,
}) {
  const checkedCount = checkedItems.length;
  const totalCount = allCheckItems.length;
  const lines = [
    '【Yandex Market 跨境店 · 供应链金融测额预约单】',
    `· 申请平台：Yandex Market 跨境店（大陆企业对公收款）`,
    `· 已发货待结算回款（估算）：${formatRmb(pendingRmb)}（约 ${formatWan(pendingRmb)}）`,
    `· 店铺月度 GMV（估算）：${formatRmb(monthlyGmvRmb)}（约 ${formatWan(monthlyGmvRmb)}）`,
    `· 拟申报店铺数量：${storeCount} 家`,
    `· 系统参考额度（约 8 成）：${formatRmb(estimate.estimatedLimit)}`,
    `· 参考费率基准：年化 ${(estimate.annualRate * 100).toFixed(0)}% + ${(estimate.serviceFeeRate * 100).toFixed(0)}% 服务费起（${estimate.termMonths} 个月期，按日计息）`,
    `· 基础准入自检：已符合 ${checkedCount} / ${totalCount} 项`,
  ];

  allCheckItems.forEach((item) => {
    const mark = checkedItems.includes(item.id) ? '[✓]' : '[ ]';
    lines.push(`  ${mark} ${item.label}`);
  });

  lines.push('注：以上为商家自测预估信息，具体额度与综合费率以资金方风控终审为准。');
  return lines.join('\n');
}
