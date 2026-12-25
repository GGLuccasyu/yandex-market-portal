import { useMemo, useRef, useState } from 'react';
import { ArrowUpRight, MagnifyingGlass, Sparkle, X } from '@phosphor-icons/react';
import { articles, findArticle, glossary, resources } from '../knowledge-data.js';
import { normalize, plainText } from '../knowledge-utils.js';
import { KnowledgeBody } from '../KnowledgeBody.jsx';

const QUICK_QUESTIONS = [
  '入驻需要什么资质和费用？',
  '每月哪几天人民币回款？',
  '如何从 Ozon / WB 一键导入商品？',
  'FBS 中国直发与 FBP 边境仓怎么选？',
  '选择 FBP 后无法激活怎么办？',
];

const FALLBACK_GUIDES = [
  { id: 'start-2', label: '店铺注册' },
  { id: 'shipping-0', label: '发货模式对比' },
  { id: 'finance-0', label: '回款计划' },
];

const SYNONYM_GROUPS = {
  '回款': ['结算', '打款', '提现', '到账', '钱没到', '压款', '人民币', 'cny', '账单', '周期', '收款', '付款', '款项'],
  '店铺注册': ['开店', '入驻', '执照', '个体户', '保证金', '押金', '流水', '主体', '申请', '资质', '费用', '营业执照'],
  '导入商品': ['搬家', '迁移', 'ozon', 'wildberries', 'wb', '采集', 'api', '上架', '产品上架', '目录'],
  '价格': ['改价', '变价', '自动变', '同步', '定价', '调价', '自动更新'],
  '激活': ['开不了', '无法激活', '激活失败', '合同', '补加'],
  '仓库': ['fbs', 'fbp', '黑河', '揽收', '轻小件', 'extra small', '500g', '发货', '直发', '半托管'],
  '佣金': ['费率', '扣点', '手续费', '积分', '抵扣'],
  '店铺id': ['shop id', 'business id', '编号', '哪里看', 'shopid', 'businessid'],
  '工单': ['客服', 'case', '申诉', '支持', '封禁', '隐藏', '质量分', '关联', '质量指数', '真实性'],
};

const TIGHT_ALIASES = {
  'wb': ['wildberries'],
  'wildberries': ['wb'],
  'cny': ['人民币'],
  '人民币': ['cny'],
  '资质': ['主体', '营业执照', '执照', '个体户', '入驻要求'],
  '费用': ['保证金', '押金', '流水', '佣金', '费率', '运费', '资费'],
  '钱没到': ['没有收到回款', '未到账', '回款'],
  '没到账': ['没有收到回款', '未到账', '不到账'],
  '不到账': ['没有收到回款', '未到账'],
  '未到账': ['没有收到回款', '不到账'],
  '一键导入': ['一键搬运', '一键迁移', '导入商品'],
  '开不了': ['无法激活', '激活'],
  '激活失败': ['无法激活', '激活'],
  '扣点': ['佣金', '费率'],
  '手续费': ['佣金', '费率'],
  '搬家': ['迁移', '导入'],
  '改价': ['价格', '同步'],
  '变价': ['价格', '自动更新'],
  '自动变': ['自动更新', '价格同步', '同步'],
  '质量分': ['质量指数'],
  '质量指数': ['质量分'],
  '店铺id': ['shopid', 'businessid', '编号'],
  'shopid': ['店铺id'],
  'businessid': ['店铺id'],
  '直发': ['fbs'],
  '半托管': ['fbp'],
  '本土发货': ['lastmile', '海外仓'],
  '最后一公里': ['lastmile', '本土发货'],
  '轻小件': ['extrasmall', '500g'],
  'extrasmall': ['轻小件', '500g'],
  'lastmile': ['本土', '本土发货'],
  'case': ['工单', '创建案例', '客服'],
  '工单': ['case', '创建案例'],
  '个体户': ['个体工商户', '营业执照'],
  '开店': ['入驻', '注册'],
  '打款': ['回款', '付款', '结算'],
  '提现': ['回款', '结算'],
  '到账': ['回款', '付款'],
};

const STOP_PHRASES = [
  '想问一下', '请问一下', '需要什么', '什么时候', '在哪里看', '在哪里', '在哪看',
  '怎么选择', '怎么选', '怎么做', '怎么看', '怎么弄', '怎么查', '为什么', '是什么',
  '有哪些', '怎么办', '可以吗', '能不能', '哪几天', '有什么', '有没有', '是不是',
  '请问', '如何', '怎么', '怎样', '为何', '在哪', '哪里', '哪些', '什么', '可以',
  '能否', '一下', '之后', '的', '了', '吗', '呢', '啊', '吧', '呀', '和', '与', '或', '跟',
];

const MULTIWORD_ASCII = ['last mile', 'extra small', 'shop id', 'business id', 'super express'];

const DOMAIN_TERMS = [
  '个体工商户', '最后一公里', '营业执照', '超级轻小件', '无法激活', '激活失败', '自动更新', '价格同步',
  '本土发货', '跨境直发', '质量指数', '关联账户', '品牌授权', '退货退款', '一键导入',
  '导入商品', '产品上架', '店铺注册', '入驻要求', '回款计划', '支付伙伴', '操作中心',
  '无法运送', '取消订单', '人民币', '保证金', '个体户', '轻小件', '海外仓', '半托管',
  '自发货', '边境仓', '揽收点', '质量分', '真实性', '自动变', '钱没到', '没到账',
  '不到账', '未到账', '开不了', '手续费', '服务费', '违禁品', '有效期', '保修期',
  '问题件', '莫斯科', '店铺id', '入驻', '开店', '注册', '资质', '费用', '押金', '流水',
  '主体', '执照', '香港', '回款', '结算', '打款', '提现', '到账', '账单', '周期',
  '收款', '付款', '款项', '压款', '每月', '导入', '迁移', '搬家', '采集', '上架',
  '商品', '产品', '目录', '价格', '改价', '变价', '同步', '定价', '激活', '合同',
  '签约', '补加', '仓库', '库存', '发货', '履约', '直发', '本土', '黑河', '东莞',
  '义乌', '深圳', '平湖', '揽收', '物流', '运费', '资费', '试算', '轨迹', '时效',
  '尺寸', '电池', '带电', '带磁', '空运', '陆运', '陆空', '渠道', '运送', '地点',
  '丢件', '赔偿', '罚款', '佣金', '费率', '扣点', '类目', '积分', '抵扣', '工单',
  '客服', '申诉', '支持', '封禁', '隐藏', '关联', '报错', '品牌', '授权', '发票',
  '退货', '退款', '售后', '禁售', '中文', '语言', '后台', '邮箱', '账号', '多店',
  '编号', '取件', '促销', '广告', '推广', '大促', '活动', '工具', '速查', '官网',
  '入口', '选择', '对比', '比较', '限额', '状态', '条码', '外箱', '交接单', '保税',
  '退税',
];

const RESOURCE_INTENT_RE = /(工具|试算|速查|费率表|定价表|轨迹|官网|网址|链接|原文|规则表|17track|入口)/i;

function extractBlocksText(blocks) {
  return (blocks || [])
    .map(block => {
      if (block.type === 'paragraph' || block.type === 'heading') return block.text;
      if (block.type === 'list') return (block.items || []).join(' ');
      if (block.type === 'table') return (block.rows || []).flat().join(' ');
      return '';
    })
    .join(' ');
}

function buildKnowledgeChunks() {
  const chunks = [];

  for (const article of articles) {
    if (article.redirect) continue;

    const groups = [];
    const stepOnlyHeadings = [];
    let current = { headingBlock: null, contentBlocks: [] };

    for (const block of article.blocks || []) {
      if (block.type === 'heading') {
        if (current.contentBlocks.length > 0) {
          groups.push(current);
        } else if (current.headingBlock) {
          stepOnlyHeadings.push(current.headingBlock.text);
        }
        current = { headingBlock: block, contentBlocks: [] };
      } else if (block.type !== 'image') {
        current.contentBlocks.push(block);
      }
    }

    if (current.contentBlocks.length > 0) {
      groups.push(current);
    } else if (current.headingBlock) {
      stepOnlyHeadings.push(current.headingBlock.text);
    }

    if (groups.length === 0) {
      const fallbackBlocks = stepOnlyHeadings.length > 0
        ? [{ type: 'list', ordered: false, items: stepOnlyHeadings.slice(0, 6) }]
        : [{ type: 'paragraph', text: article.description || article.title }];
      groups.push({ headingBlock: null, contentBlocks: fallbackBlocks });
    } else if (stepOnlyHeadings.length > 0 && groups[0].contentBlocks.length < 4) {
      groups[0].contentBlocks = [
        ...groups[0].contentBlocks,
        { type: 'list', ordered: false, items: stepOnlyHeadings.slice(0, 6) },
      ];
    }

    const articleKeywordsNorm = normalize(
      `${article.keywords || ''} ${article.description || ''} ${article.chapterName || ''}`
    );
    const articleTitleNorm = normalize(article.title);
    const stepTextExtra = stepOnlyHeadings.length > 0 ? normalize(stepOnlyHeadings.join(' ')) : '';

    const articleFirstTable = (article.blocks || []).find(block => block.type === 'table') || null;

    groups.forEach((group, groupIndex) => {
      const baseBlocks = group.contentBlocks.slice(0, 4);
      const hasTable = baseBlocks.some(block => block.type === 'table');
      const previewBlocks = !hasTable && articleFirstTable
        ? [...baseBlocks.slice(0, 3), articleFirstTable]
        : baseBlocks;
      const sectionId = group.headingBlock?.id || 'article-start';
      const sectionTitle = group.headingBlock?.text || article.title;
      const bodyRaw = extractBlocksText(previewBlocks);

      chunks.push({
        id: `${article.id}::${sectionId}`,
        kind: article.kind === 'question' ? 'question' : 'guide',
        sectionId,
        sectionTitle,
        articleId: article.id,
        articleTitle: article.title,
        chapterName: article.chapterName || '运营指南',
        related: article.related || [],
        resourceName: article.resource || null,
        previewBlocks,
        primaryTarget: { type: 'article', id: article.id },
        sectionNorm: normalize(sectionTitle),
        titleNorm: articleTitleNorm,
        keywordsNorm: articleKeywordsNorm,
        bodyNorm: normalize(bodyRaw) + (groupIndex === 0 ? stepTextExtra : ''),
      });
    });
  }

  for (const resource of resources) {
    const summaryText = `${resource.purpose}（分类：${resource.format}）。`;
    chunks.push({
      id: `resource::${resource.name}`,
      kind: 'resource',
      sectionId: 'resource-entry',
      sectionTitle: resource.name,
      articleId: null,
      articleTitle: resource.name,
      chapterName: '在线工具与官方入口',
      related: [],
      resourceName: resource.name,
      href: resource.href,
      previewBlocks: [{ type: 'paragraph', text: summaryText }],
      primaryTarget: { type: 'resources', highlight: resource.name },
      sectionNorm: normalize(resource.name),
      titleNorm: normalize(resource.name),
      keywordsNorm: normalize(`${resource.format} ${resource.group || ''} ${resource.keywords || ''} 在线工具 官方入口`),
      bodyNorm: normalize(resource.purpose),
    });
  }

  for (const item of glossary) {
    chunks.push({
      id: `glossary::${item.term}`,
      kind: 'term',
      sectionId: 'glossary-entry',
      sectionTitle: item.term,
      articleId: null,
      articleTitle: '术语速查',
      chapterName: '跨境术语词典',
      related: [],
      resourceName: null,
      previewBlocks: [{ type: 'paragraph', text: item.description }],
      primaryTarget: { type: 'glossary' },
      sectionNorm: normalize(item.term),
      titleNorm: normalize(item.term),
      keywordsNorm: normalize(`术语 名词解释 ${item.term}`),
      bodyNorm: normalize(item.description),
    });
  }

  return chunks;
}

const NORMALIZED_SYNONYM_GROUPS = Object.entries(SYNONYM_GROUPS).map(([canonical, list]) => ({
  canonical: normalize(canonical),
  terms: [normalize(canonical), ...list.map(normalize)].filter(Boolean),
}));

let cachedChunks = null;
function getKnowledgeChunks() {
  if (!cachedChunks) {
    cachedChunks = buildKnowledgeChunks();
  }
  return cachedChunks;
}

function tokenizeQuery(rawQuery) {
  const lowered = plainText(rawQuery).toLowerCase().trim();
  if (!lowered) return { cleanNorm: '', concepts: [], rawLower: '' };

  const concepts = [];
  const seen = new Set();
  const addConcept = token => {
    const norm = normalize(token);
    if (norm.length < 2 || seen.has(norm)) return;
    seen.add(norm);
    concepts.push(norm);
  };

  for (const phrase of MULTIWORD_ASCII) {
    if (lowered.includes(phrase)) {
      addConcept(phrase);
    }
  }

  if (/店铺\s*id/i.test(lowered)) {
    addConcept('店铺id');
  }

  const asciiMatches = lowered.match(/[a-z0-9]{2,}/g) || [];
  for (const token of asciiMatches) {
    addConcept(token);
  }

  let chineseText = lowered.replace(/[a-z0-9]+/g, ' ');
  for (const stop of STOP_PHRASES) {
    chineseText = chineseText.split(stop).join(' ');
  }

  const segments = chineseText
    .replace(/[\p{P}\p{S}]+/gu, ' ')
    .split(/\s+/)
    .map(seg => seg.trim())
    .filter(seg => seg.length >= 2);

  for (const seg of segments) {
    const matchedDomain = [];
    for (const term of DOMAIN_TERMS) {
      if (seg.includes(term)) {
        matchedDomain.push(term);
      }
    }

    if (matchedDomain.length > 0) {
      let remainder = seg;
      for (const term of matchedDomain) {
        addConcept(term);
        remainder = remainder.split(term).join(' ');
      }
      if (seg.length <= 4) {
        addConcept(seg);
      }
      for (const part of remainder.split(/\s+/).filter(p => p.length >= 2 && p.length <= 6)) {
        addConcept(part);
      }
    } else {
      if (seg.length <= 4) {
        addConcept(seg);
      }
      for (let i = 0; i <= seg.length - 2; i++) {
        addConcept(seg.slice(i, i + 2));
      }
    }
  }

  const cleanNorm = normalize(chineseText.replace(/\s+/g, '') + asciiMatches.join(''));
  return { cleanNorm, concepts, rawLower: lowered };
}

function resolveResourceByName(name) {
  if (!name) return null;
  return resources.find(item => item.name === name || item.name.includes(name) || name.includes(item.name)) || null;
}

function scoreChunk(chunk, parsedQuery, activeGroups) {
  const { cleanNorm, concepts, rawLower } = parsedQuery;
  let score = 0;
  let matchedConcepts = 0;

  if (cleanNorm.length >= 3) {
    if (chunk.sectionNorm.includes(cleanNorm)) score += 42;
    else if (chunk.titleNorm.includes(cleanNorm)) score += 36;
    else if (chunk.bodyNorm.includes(cleanNorm)) score += 18;
  }

  for (const concept of concepts) {
    let conceptScore = 0;

    if (chunk.sectionNorm.includes(concept)) conceptScore = Math.max(conceptScore, 26);
    if (chunk.titleNorm.includes(concept)) conceptScore = Math.max(conceptScore, 22);
    if (chunk.keywordsNorm.includes(concept)) conceptScore = Math.max(conceptScore, 14);
    if (chunk.bodyNorm.includes(concept)) {
      const occurrences = chunk.bodyNorm.split(concept).length - 1;
      conceptScore = Math.max(conceptScore, 12 + Math.min(6, (occurrences - 1) * 2));
    }

    if (conceptScore === 0) {
      const aliases = TIGHT_ALIASES[concept] || [];
      for (const alias of aliases) {
        if (chunk.sectionNorm.includes(alias)) conceptScore = Math.max(conceptScore, 17);
        else if (chunk.titleNorm.includes(alias)) conceptScore = Math.max(conceptScore, 15);
        else if (chunk.keywordsNorm.includes(alias)) conceptScore = Math.max(conceptScore, 11);
        else if (chunk.bodyNorm.includes(alias)) conceptScore = Math.max(conceptScore, 9);
      }
    }

    if (conceptScore > 0) {
      score += conceptScore;
      matchedConcepts += 1;
    }
  }

  if (concepts.length > 0 && matchedConcepts > 0) {
    const coverage = matchedConcepts / concepts.length;
    score += Math.round(coverage * 32);
    if (concepts.length >= 2 && matchedConcepts === concepts.length) {
      score += 16;
    }
  }

  for (const group of activeGroups) {
    let groupBonus = 0;
    if (chunk.sectionNorm.includes(group.canonical) || chunk.titleNorm.includes(group.canonical)) {
      groupBonus += 12;
    } else if (chunk.bodyNorm.includes(group.canonical) || chunk.keywordsNorm.includes(group.canonical)) {
      groupBonus += 7;
    }

    let termHits = 0;
    for (const syn of group.terms) {
      if (syn === group.canonical) continue;
      if (
        chunk.sectionNorm.includes(syn) ||
        chunk.titleNorm.includes(syn) ||
        chunk.keywordsNorm.includes(syn) ||
        chunk.bodyNorm.includes(syn)
      ) {
        termHits += 1;
      }
    }
    groupBonus += Math.min(8, termHits * 2);
    score += Math.min(16, groupBonus);
  }

  if (score === 0) return 0;

  if (chunk.kind === 'guide' || chunk.kind === 'question') {
    score += 6;
  } else if (chunk.kind === 'resource') {
    if (RESOURCE_INTENT_RE.test(rawLower)) {
      score += 18;
    } else {
      score -= 4;
    }
  } else if (chunk.kind === 'term') {
    const isDefinitionAsk = /(是什么|什么意思|术语|含义|定义)/.test(rawLower);
    const exactTerm = concepts.some(c => chunk.sectionNorm === c || chunk.sectionNorm.startsWith(c));
    if (isDefinitionAsk && exactTerm) {
      score += 24;
    } else if (!exactTerm) {
      score -= 6;
    }
  }

  return Math.max(0, score);
}

export function queryOfflineKb(rawQuery) {
  const trimmed = String(rawQuery || '').trim();
  if (!trimmed) return null;

  const parsedQuery = tokenizeQuery(trimmed);
  if (parsedQuery.concepts.length === 0 && parsedQuery.cleanNorm.length < 2) {
    return { top: null, secondaryLinks: [] };
  }

  const activeGroups = NORMALIZED_SYNONYM_GROUPS.filter(group =>
    parsedQuery.concepts.some(concept =>
      group.terms.some(term => term === concept || (concept.length >= 2 && term.includes(concept)) || (term.length >= 2 && concept.includes(term)))
    )
  );

  const chunks = getKnowledgeChunks();
  const scored = chunks
    .map(chunk => ({ chunk, score: scoreChunk(chunk, parsedQuery, activeGroups) }))
    .filter(item => item.score >= 16)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return { top: null, secondaryLinks: [] };
  }

  const top = scored[0].chunk;
  const secondaryLinks = [];
  const seenKeys = new Set([top.articleId ? `article:${top.articleId}` : `chunk:${top.id}`]);

  const pushLink = (key, label, target) => {
    if (secondaryLinks.length >= 2 || seenKeys.has(key)) return;
    seenKeys.add(key);
    secondaryLinks.push({ key, label, target });
  };

  if (top.resourceName && top.kind !== 'resource') {
    const matchedRes = resolveResourceByName(top.resourceName);
    if (matchedRes) {
      pushLink(`resource:${matchedRes.name}`, matchedRes.name, { type: 'resources', highlight: matchedRes.name });
    }
  } else {
    const matchedResourceHit = scored.find(item => item.chunk.kind === 'resource' && item.score >= 22);
    if (matchedResourceHit && top.kind !== 'resource') {
      const resName = matchedResourceHit.chunk.resourceName;
      pushLink(`resource:${resName}`, resName, { type: 'resources', highlight: resName });
    }
  }

  for (const relId of top.related || []) {
    const relArticle = findArticle(relId);
    if (relArticle && !relArticle.redirect) {
      pushLink(`article:${relArticle.id}`, relArticle.title, { type: 'article', id: relArticle.id });
    }
  }

  for (const item of scored.slice(1)) {
    if (secondaryLinks.length >= 2) break;
    if (item.chunk.articleId) {
      pushLink(`article:${item.chunk.articleId}`, item.chunk.articleTitle, { type: 'article', id: item.chunk.articleId });
    } else if (item.chunk.kind === 'resource') {
      pushLink(`resource:${item.chunk.resourceName}`, item.chunk.resourceName, { type: 'resources', highlight: item.chunk.resourceName });
    }
  }

  return { top, score: scored[0].score, secondaryLinks };
}

export function OfflineKbAgent({ onNavigate }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const activeQuery = query.trim();

  const answer = useMemo(() => (activeQuery ? queryOfflineKb(activeQuery) : null), [activeQuery]);

  const handleSubmit = event => {
    event.preventDefault();
    if (!query.trim()) {
      inputRef.current?.focus();
    }
  };

  const handleChipClick = question => {
    setQuery(question);
    inputRef.current?.focus();
  };

  const handleClear = () => {
    setQuery('');
    inputRef.current?.focus();
  };

  const primaryButtonLabel = answer?.top?.kind === 'resource'
    ? '前往工具与资料'
    : answer?.top?.kind === 'term'
      ? '查看术语速查'
      : '查看完整图文步骤';

  return (
    <section className="kb-agent-dock" aria-label="卖家智库智能问答">
      <div className="kb-agent-top">
        <span className="kb-agent-badge">
          <Sparkle size={15} weight="fill" aria-hidden="true" />
          卖家智库智能问答
        </span>
        <span className="kb-agent-mode">OFFLINE KNOWLEDGE ENGINE · 实时直答</span>
      </div>

      <form className="kb-agent-form" role="search" onSubmit={handleSubmit}>
        <MagnifyingGlass size={18} color="#71717a" aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          aria-label="向卖家知识库提问"
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="直接提问，例如：每月哪几天回款？如何从 Ozon 导入商品？FBP 无法激活怎么办？"
        />
        {query && (
          <button
            type="button"
            className="kb-agent-clear"
            onClick={handleClear}
            aria-label="清空提问"
          >
            <X size={16} />
          </button>
        )}
        <button type="submit" className="kb-agent-submit">
          提问直答
        </button>
      </form>

      <div className="kb-agent-chips">
        <span>高频直答：</span>
        {QUICK_QUESTIONS.map(question => (
          <button
            key={question}
            type="button"
            className="kb-agent-chip"
            onClick={() => handleChipClick(question)}
          >
            {question}
          </button>
        ))}
      </div>

      {activeQuery && (
        <div className="kb-agent-answer" aria-live="polite">
          {answer?.top ? (
            <>
              <div className="kb-agent-answer-head">
                <span>匹配来源：{answer.top.chapterName} · {answer.top.articleTitle}</span>
              </div>
              <h3>{answer.top.sectionTitle}</h3>
              <KnowledgeBody blocks={answer.top.previewBlocks} compact />
              <div className="kb-agent-answer-links">
                <button
                  type="button"
                  className="kb-agent-jump"
                  onClick={() => onNavigate(answer.top.primaryTarget)}
                >
                  {primaryButtonLabel}
                  <ArrowUpRight size={15} />
                </button>
                {answer.secondaryLinks.map(link => (
                  <button
                    key={link.key}
                    type="button"
                    className="kb-agent-jump is-secondary"
                    onClick={() => onNavigate(link.target)}
                  >
                    {link.label}
                    <ArrowUpRight size={15} />
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="kb-agent-answer-head">
                <span>知识库即时检索 · 推荐核心入口</span>
              </div>
              <h3>暂未找到与「{activeQuery}」直接对应的说明</h3>
              <div className="guide-prose is-compact">
                <p>可以尝试输入更简短的业务关键词（例如：入驻、回款、Ozon、FBS、轻小件、工单），或直接查阅下方三篇核心入门指南：</p>
              </div>
              <div className="kb-agent-answer-links">
                {FALLBACK_GUIDES.map((guide, index) => (
                  <button
                    key={guide.id}
                    type="button"
                    className={`kb-agent-jump${index > 0 ? ' is-secondary' : ''}`}
                    onClick={() => onNavigate({ type: 'article', id: guide.id })}
                  >
                    {guide.label}
                    <ArrowUpRight size={15} />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}
