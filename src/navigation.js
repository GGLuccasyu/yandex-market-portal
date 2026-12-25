// Task-oriented Mega-Menu mapped strictly to ready, verified Knowledge Base entries.
const article = (title, description, id) => ({ title, description, target: { type: 'article', id } });
const chapter = (title, description, id) => ({ title, description, target: { type: 'chapter', id } });
const resource = (title, description, highlight) => ({ title, description, target: { type: 'resources', highlight } });

export const navigation = [
  {
    id: 'getting-started',
    label: '开店入门',
    groups: [
      {
        title: '入驻准备',
        items: [
          article('了解平台生态与入口', '商城、卖家后台与官方中文文档导航', 'start-0'),
          article('核对入驻主体要求', '零保证金政策、执照年限与多店规范', 'start-1'),
          article('理清开店全流程', '从注册账号到签约激活的标准顺序', 'start-3'),
          article('注册 Yandex 账号邮箱', '创建卖家登录所需的 Yandex ID', 'start-4'),
        ],
      },
      {
        title: '注册与激活',
        items: [
          article('店铺注册十步图解', '跟随界面截图完成主体信息与店铺创建', 'start-2'),
          article('店铺激活与结算绑定', '检查首件商品、FBS 仓库与支付伙伴签约', 'start-5'),
          article('禁售与限制商品核查', '上架前排查平台禁售品与干线运输限制', 'start-6'),
          article('上传品牌授权资质', '品牌证明文件类型、有效期与提交流程', 'brand-0'),
        ],
      },
      {
        title: '快速上手设置',
        items: [
          article('切换卖家后台为中文', '一键将操作界面设为简体中文', 'product-2'),
          article('查找 Business ID 与 Shop ID', '定位后台店铺编号以供对接核验', 'faq-0'),
          article('排查 FBP 无法激活问题', '按标准顺序完成初始直发仓库激活', 'faq-1'),
        ],
      },
    ],
    featured: {
      label: '新卖家必读',
      title: '零门槛极速开店全指南',
      description: '从营业执照准备到首单激活，按顺序梳理全部关键动作。',
      target: { type: 'chapter', id: 'start' },
    },
  },
  {
    id: 'products-fulfillment',
    label: '商品与履约',
    groups: [
      {
        title: '商品管理',
        items: [
          article('从 Ozon / WB 一键导入商品', '通过 API 快速同步既有俄区商品目录', 'product-0'),
          article('排查导入后价格自动变动', '管理源平台价格同步开关，保障独立定价', 'faq-2'),
          article('品牌商品真实性核验应对', '遇到品牌资质质询时的材料准备与申诉', 'faq-7'),
        ],
      },
      {
        title: '两种跨境履约',
        items: [
          article('对比 FBS 直发与 FBP 边境仓', '按货源位置与资金周转选择最优模式', 'shipping-0'),
          article('FBS 中国直发与干线时效', '了解空运/陆空/陆运分档标准与交仓流程', 'shipping-2'),
          article('FBP 边境仓半托管入仓', '创建供货单、打印 6×4 条码与交接单规范', 'shipping-1'),
        ],
      },
      {
        title: '仓库配置与售后',
        items: [
          article('五步添加 FBS 仓库与库存', '配置揽收服务点、工作时间与日单量上限', 'shipping-3'),
          article('Extra Small 轻小件专仓设置', '≤500g 且 ≤1500₽ 轻小件独立建仓与转仓', 'logistics-2'),
          article('物流报错定位与排查', '处理“无法运送至所选地点”或商品被隐藏', 'logistics-1'),
          article('退货周期与退款账单核对', '了解买家退货规则及售后对结算款的影响', 'returns-1'),
        ],
      },
    ],
    featured: {
      label: '跨境仓配体系',
      title: 'FBS 与 FBP 双模式全景对比',
      description: '支持单店多仓并行，从国内一件代发平滑升级至黑河边境仓半托管。',
      target: { type: 'chapter', id: 'shipping' },
    },
  },
  {
    id: 'business-finance',
    label: '结算与增长',
    groups: [
      {
        title: '人民币回款与账单',
        items: [
          article('每月 4 次结算周期详解', '4 / 12 / 20 / 28 日固定回款节点与起结标准', 'finance-0'),
          article('结算资料提交与签约流程', '绑定人民币回款通道所需的四项基础资料', 'finance-1'),
          article('查询回款状态与财务账单', '区分等待付款、已发送、已转账与异常处理', 'finance-2'),
          article('回款逾期未到账排查', '超过计划日 5 天未到账的核查与申诉路径', 'faq-10'),
        ],
      },
      {
        title: '费率、积分与推广',
        items: [
          article('平台类目佣金查询指南', '查询跨境直发官方类目佣金率标准', 'finance-3'),
          article('平台补贴积分自动抵扣', '折扣补偿积分抵扣佣金、推广与尾程机制', 'finance-5'),
          article('平台大促活动与广告工具', '了解 Bestsellers 促销报名与曝光加速途径', 'marketing-0'),
        ],
      },
      {
        title: '供应链金融与资金周转',
        items: [
          {
            title: '跨境店铺提前回款方案',
            description: '凭已发货订单提前回笼约 8 成货款，当天放款至对公户',
            target: { type: 'finance' },
          },
          resource('类目佣金速查工具', '输入商品关键词即查对应类目佣金参考', '类目佣金速查工具'),
          resource('跨境运费在线试算', '按包裹实重与渠道测算头程跨境物流成本', '跨境运费定价表'),
          resource('跨境包裹轨迹追踪', '通过 17TRACK 实时查询发出包裹节点状态', '跨境包裹轨迹查询'),
        ],
      },
    ],
    featured: {
      label: '旺季资金放大器',
      title: '跨境供应链金融 · 提前回款',
      description: '已发货待结算回款约 8 成授信、额度无上限、年化 8%+1% 服务费起，当天放款助力旺季备货。',
      target: { type: 'finance' },
    },
  },
  {
    id: 'resources-support',
    label: '智库与支持',
    groups: [
      {
        title: '智库快速通道',
        items: [
          { title: '卖家知识库总览（含智能问答）', description: '使用离线智能问答秒查规则、报错与分步教程', target: { type: 'library' } },
          { title: '高频问题解答库 (FAQ)', description: '按开店、商品、物流与收款分类定位常见卡点', target: { type: 'faq' } },
          { title: '跨境术语速查词典', description: '快速厘清 FBS、FBP、Extra Small、质量指数等核心概念', target: { type: 'glossary' } },
          { title: '在线工具与官方规则索引', description: '集中访问佣金速查、运费试算与平台官方原文', target: { type: 'resources' } },
        ],
      },
      {
        title: '常见异常急救',
        items: [
          article('多店铺防关联与合规规范', '营业执照、微信号与网络环境隔离操作红线', 'faq-5'),
          article('店铺质量指数过低应对', '避免频繁取消订单与延迟发货导致的限流封禁', 'faq-6'),
          article('轻小件仓库商品不显示排查', '核对重量货值门槛与渠道匹配关系', 'faq-4'),
        ],
      },
      {
        title: '官方客服支持',
        items: [
          article('向平台提交支持工单 (开 Case)', '后台消息中心创建案例与提交截图标准步骤', 'support-0'),
          resource('Yandex 官方中文帮助中心', '查阅平台官方维护的中文规则文档库', 'Yandex 官方中文教程'),
        ],
      },
    ],
    featured: {
      label: '即时排障',
      title: '卖家知识库与智能问答',
      description: '支持自然语言提问秒出政策结论、结算表格与分步图文教程直达。',
      target: { type: 'library' },
    },
  },
];
