import type { CourseCardDTO, ArticleListItem } from "@/lib/services/course-service";

type MockArticle = {
  id: string;
  title: string;
  slug: string;
  position: number;
  isFreePreview: boolean;
  contentMdx: string;
  videoUrl?: string | null;
};

type MockCourse = {
  course: {
    id: string;
    name: string;
    slug: string;
    coverUrl: string;
    desc: string;
    highlight: string | null;
    priceInCents: number;
    isFree: boolean;
    status: "DRAFT" | "REVIEW" | "PUBLISHED" | "UNLISTED";
    visibility: "PUBLISHED" | "UNLISTED" | "PRIVATE";
    category: string | null;
    tags: string[];
    totalLessons: number;
    totalDuration: number;
    sortOrder: number;
    authorId: string;
    author: {
      id: string;
      nickname: string | null;
    };
  };
  articles: MockArticle[];
};

const mockCourses: MockCourse[] = [
  {
    course: {
      id: "mock-course-nextjs",
      name: "Next.js 14 全栈实战营",
      slug: "nextjs-fullstack-bootcamp",
      coverUrl: "/placeholder-course.svg",
      desc: "从 0 到 1 构建 Next.js 14 + Prisma + Stripe 的知识付费平台，涵盖从产品设计到部署上线的完整流程。",
      highlight:
        "循序渐进的项目驱动课程，配套代码片段、架构图与 Checklists，助你快速交付。",
      priceInCents: 24900,
      isFree: false,
      status: "PUBLISHED",
      visibility: "PUBLISHED",
      category: "Web 开发",
      tags: ["Next.js", "Prisma", "Stripe"],
      totalLessons: 6,
      totalDuration: 77,
      sortOrder: 1,
      authorId: "mock-author",
      author: {
        id: "mock-author",
        nickname: "陈老师",
      },
    },
    articles: [
      {
        id: "mock-article-kickoff",
        title: "开营：项目说明与环境准备",
        slug: "kickoff",
        position: 1,
        isFreePreview: true,
        contentMdx: `## 课程简介

欢迎加入 **Next.js 全栈实战营**！本节将介绍课程产物、技术栈与验收标准，并带你完成基础环境搭建。

### 你将收获

- 完整的知识付费平台产品蓝图
- 本地开发环境与工具链配置
- 团队协作与代码规范约定`,
      },
      {
        id: "mock-article-prisma-modeling",
        title: "核心数据模型与 Prisma 设计",
        slug: "prisma-modeling",
        position: 2,
        isFreePreview: false,
        contentMdx: `## 统一数据语言

本节梳理课程、章节、订单、支付等核心模型，并通过 Prisma Schema 演示如何实现。

### 小结

确保所有查询默认过滤 \`deletedAt\`，为幂等与审计预留字段。`,
      },
      {
        id: "mock-article-auth-acl",
        title: "认证与权限：NextAuth + ACL",
        slug: "auth-and-acl",
        position: 3,
        isFreePreview: false,
        contentMdx: `## 支撑安全访问

通过 Credentials Provider 实现邮箱密码登录，封装 ACL 中间层确保页面与接口权限一致。`,
      },
      {
        id: "mock-article-payments",
        title: "支付流程与 Webhook 幂等",
        slug: "payments-and-webhooks",
        position: 4,
        isFreePreview: false,
        contentMdx: `## 完整支付体验

模拟 Stripe Checkout 创建订单、确认支付、Webhook 回调与发放 Enrollment。`,
      },
      {
        id: "mock-article-frontend",
        title: "前端界面：课程展示到学习体验",
        slug: "frontend-experience",
        position: 5,
        isFreePreview: false,
        contentMdx: `## 设计系统与交互细节

构建课程卡片、详情页、目录导航与阅读体验，覆盖 Skeleton、空状态与响应式布局。`,
      },
      {
        id: "mock-article-deployment",
        title: "部署与一键启动",
        slug: "deployment",
        position: 6,
        isFreePreview: false,
        contentMdx: `## 打包上线

通过 Docker Compose 启动 Next.js + Postgres，配置环境变量与 Seed 脚本，实现一键启动。`,
      },
    ],
  },
  {
    course: {
      id: "mock-course-creator",
      name: "高效创作者的内容迭代手册",
      slug: "creator-iteration-handbook",
      coverUrl: "/placeholder-course.svg",
      desc: "定位、结构化、交付与迭代：打造可持续更新的知识产品体系。",
      highlight:
        "拆解内容增长飞轮，从读者调研到付费转换，一套流程支撑长期经营。",
      priceInCents: 15900,
      isFree: false,
      status: "PUBLISHED",
      visibility: "PUBLISHED",
      category: "创作与增长",
      tags: ["内容", "运营", "增长"],
      totalLessons: 5,
      totalDuration: 52,
      sortOrder: 2,
      authorId: "mock-author",
      author: {
        id: "mock-author",
        nickname: "陈老师",
      },
    },
    articles: [
      {
        id: "mock-article-flywheel",
        title: "认知搭建：为什么你需要飞轮",
        slug: "why-flywheel",
        position: 1,
        isFreePreview: true,
        contentMdx: `## 找到可持续的内容机制

通过案例拆解，理解内容飞轮的三个阶段与关键指标。`,
      },
      {
        id: "mock-article-research",
        title: "用户调研与课程定位",
        slug: "research-and-positioning",
        position: 2,
        isFreePreview: false,
        contentMdx: `## 收敛受众需求

利用访谈、问卷与数据指标描绘用户画像，确定课程核心价值。`,
      },
      {
        id: "mock-article-structure",
        title: "结构化课程与迭代节奏",
        slug: "structuring-course",
        position: 3,
        isFreePreview: false,
        contentMdx: `## 设计升级路径

制定内容地图、迭代节奏与反馈采集机制，保障课程持续更新。`,
      },
      {
        id: "mock-article-conversion",
        title: "转化率优化与销售策略",
        slug: "conversion-optimization",
        position: 4,
        isFreePreview: false,
        contentMdx: `## 让价值被看见

结合落地页、试读章节与口碑传播，提升转化率与复购率。`,
      },
      {
        id: "mock-article-learning-experience",
        title: "学习体验与社群运营",
        slug: "learning-experience",
        position: 5,
        isFreePreview: false,
        contentMdx: `## 激活学员参与度

设计学习路径、交付节奏与社群互动机制，提升学习完成率。`,
      },
    ],
  },
  {
    course: {
      id: "mock-course-algorithmic-thinking",
      name: "算法思维：高手决策的思考框架",
      slug: "algorithmic-thinking-framework",
      coverUrl: "/placeholder-course.svg",
      desc: "从抽象建模到可执行策略，掌握拆解复杂问题与构建解决方案的核心方法。",
      highlight:
        "通过真实业务案例练习算法思维，让你在高压决策环境中保持清晰与高效。",
      priceInCents: 18900,
      isFree: false,
      status: "PUBLISHED",
      visibility: "PUBLISHED",
      category: "决策与思维",
      tags: ["算法思维", "模型化", "问题拆解"],
      totalLessons: 3,
      totalDuration: 32,
      sortOrder: 3,
      authorId: "mock-author",
      author: {
        id: "mock-author",
        nickname: "陈老师",
      },
    },
    articles: [
      {
        id: "mock-article-algo-abstraction",
        title: "建立问题抽象层",
        slug: "abstraction-layer",
        position: 1,
        isFreePreview: true,
        contentMdx: `## 找到通用结构

通过识别输入、约束与目标，将杂乱的问题映射为可计算的模型。`,
      },
      {
        id: "mock-article-algo-divide",
        title: "分治与动态规划的思考方式",
        slug: "divide-and-conquer",
        position: 2,
        isFreePreview: false,
        contentMdx: `## 递归拆分复杂度

学习如何拆分子问题、判断最优子结构，并在业务中快速落地。`,
      },
      {
        id: "mock-article-algo-decision-tree",
        title: "决策树与贪心策略的应用",
        slug: "decision-tree",
        position: 3,
        isFreePreview: false,
        contentMdx: `## 平衡效率与准确性

结合决策树与贪心策略，评估成本、收益与风险。`,
      },
    ],
  },
  {
    course: {
      id: "mock-course-probability-decisions",
      name: "概率：应对不确定性决策的数学工具",
      slug: "probability-for-decisions",
      coverUrl: "/placeholder-course.svg",
      desc: "把概率思维转化为决策底层能力，掌握不确定环境下的判断方法。",
      highlight:
        "以商业与产品案例讲解贝叶斯、期望值、蒙特卡洛等实用工具。",
      priceInCents: 17900,
      isFree: false,
      status: "PUBLISHED",
      visibility: "PUBLISHED",
      category: "数据与分析",
      tags: ["概率论", "贝叶斯", "决策分析"],
      totalLessons: 3,
      totalDuration: 33,
      sortOrder: 4,
      authorId: "mock-author",
      author: {
        id: "mock-author",
        nickname: "陈老师",
      },
    },
    articles: [
      {
        id: "mock-article-probability-basics",
        title: "从直觉到概率模型",
        slug: "probability-basics",
        position: 1,
        isFreePreview: true,
        contentMdx: `## 避免认知偏差

用概率语言描述不确定性，构建可计算的判断框架。`,
      },
      {
        id: "mock-article-probability-bayes",
        title: "贝叶斯更新与实时决策",
        slug: "bayesian-update",
        position: 2,
        isFreePreview: false,
        contentMdx: `## 用信息增量修正假设

通过案例推演如何在产品增长中使用贝叶斯推断。`,
      },
      {
        id: "mock-article-probability-montecarlo",
        title: "蒙特卡洛模拟实践",
        slug: "monte-carlo",
        position: 3,
        isFreePreview: false,
        contentMdx: `## 多路径预测

搭建简单的模拟模型，评估不同策略的成功概率分布。`,
      },
    ],
  },
  {
    course: {
      id: "mock-course-growth-methodology",
      name: "X 增长的系统方法论",
      slug: "x-growth-system-methodology",
      coverUrl: "/placeholder-course.svg",
      desc: "构建从定位、实验到规模化的增长体系，沉淀可复制的打法。",
      highlight:
        "拆解 AARRR 指标体系与北极星指标，串起策略、执行与复盘闭环。",
      priceInCents: 21900,
      isFree: false,
      status: "PUBLISHED",
      visibility: "PUBLISHED",
      category: "增长策略",
      tags: ["增长", "AARRR", "实验设计"],
      totalLessons: 3,
      totalDuration: 39,
      sortOrder: 5,
      authorId: "mock-author",
      author: {
        id: "mock-author",
        nickname: "陈老师",
      },
    },
    articles: [
      {
        id: "mock-article-growth-northstar",
        title: "增长模型与北极星指标",
        slug: "north-star-metric",
        position: 1,
        isFreePreview: true,
        contentMdx: `## 明确增长方向

确定业务的核心价值传递路径，并拆解驱动增长的关键要素。`,
      },
      {
        id: "mock-article-growth-experiments",
        title: "实验设计与执行体系",
        slug: "experiment-design",
        position: 2,
        isFreePreview: false,
        contentMdx: `## 高效验证假设

规划增长实验手册，覆盖假设、分层、样本量与验收标准。`,
      },
      {
        id: "mock-article-growth-flywheel",
        title: "增长飞轮的构建与复盘",
        slug: "growth-flywheel",
        position: 3,
        isFreePreview: false,
        contentMdx: `## 让成功可复制

通过案例复盘沉淀流程，让增长从一次性爆发变为持续循环。`,
      },
    ],
  },
  {
    course: {
      id: "mock-course-personal-branding",
      name: "打造个人IP之路",
      slug: "personal-branding-roadmap",
      coverUrl: "/placeholder-course.svg",
      desc: "系统梳理从定位、内容、渠道到商业化的个人IP打造流程。",
      highlight:
        "提供模板、话术与运营手册，帮助你搭建稳定输出与转化机制。",
      priceInCents: 14900,
      isFree: false,
      status: "PUBLISHED",
      visibility: "PUBLISHED",
      category: "品牌与创作",
      tags: ["个人品牌", "内容运营", "变现"],
      totalLessons: 3,
      totalDuration: 30,
      sortOrder: 6,
      authorId: "mock-author",
      author: {
        id: "mock-author",
        nickname: "陈老师",
      },
    },
    articles: [
      {
        id: "mock-article-branding-value",
        title: "找到独特价值主张",
        slug: "value-proposition",
        position: 1,
        isFreePreview: true,
        contentMdx: `## 从人群到故事

拆解定位方法，识别真正吸引受众的个人标签。`,
      },
      {
        id: "mock-article-branding-matrix",
        title: "内容矩阵与渠道选择",
        slug: "content-matrix",
        position: 2,
        isFreePreview: false,
        contentMdx: `## 打造持续输出能力

设计长短内容组合，匹配合适的承载渠道并规划节奏。`,
      },
      {
        id: "mock-article-branding-monetization",
        title: "变现路径与商业合作",
        slug: "monetization-roadmap",
        position: 3,
        isFreePreview: false,
        contentMdx: `## 从影响力到收入

制定课程、社群、咨询等多元变现方案，并构建复盘机制。`,
      },
    ],
  },
  {
    course: {
      id: "mock-course-x-0-50k-growth",
      name: "X 从0到50k增长之路",
      slug: "x-0-to-50k-growth",
      coverUrl: "/placeholder-course.svg",
      desc: "复盘一个从 0 到 50k 用户的增长项目，还原每一步的策略与执行。",
      highlight:
        "真实数据、实验记录与团队协作拆解，帮助你照着执行、少踩坑。",
      priceInCents: 20900,
      isFree: false,
      status: "PUBLISHED",
      visibility: "PUBLISHED",
      category: "运营与案例",
      tags: ["案例复盘", "用户增长", "实战"],
      totalLessons: 3,
      totalDuration: 36,
      sortOrder: 7,
      authorId: "mock-author",
      author: {
        id: "mock-author",
        nickname: "陈老师",
      },
    },
    articles: [
      {
        id: "mock-article-0-50k-coldstart",
        title: "冷启动与种子用户策略",
        slug: "cold-start",
        position: 1,
        isFreePreview: true,
        contentMdx: `## 点燃第一批增长

从社群、小工具与活动中积累第一批种子用户。`,
      },
      {
        id: "mock-article-0-50k-hacks",
        title: "增长黑客工具箱",
        slug: "growth-hacks",
        position: 2,
        isFreePreview: false,
        contentMdx: `## 提升转化的关键动作

复盘最有效的裂变、留存与唤醒策略，附带复盘数据。`,
      },
      {
        id: "mock-article-0-50k-alignment",
        title: "从指标到组织协同",
        slug: "team-alignment",
        position: 3,
        isFreePreview: false,
        contentMdx: `## 让增长成为团队能力

明确跨部门协作机制、仪表盘与日常复盘节奏。`,
      },
    ],
  },
];

function toCard(course: MockCourse["course"]): CourseCardDTO {
  return {
    id: course.id,
    slug: course.slug,
    name: course.name,
    coverUrl: course.coverUrl,
    highlight: course.highlight,
    priceInCents: course.priceInCents,
    isFree: course.isFree,
    author: course.author,
  };
}

function toListArticles(course: MockCourse): ArticleListItem[] {
  return course.articles
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((article) => ({
      id: article.id,
      title: article.title,
      slug: article.slug,
      position: article.position,
      isFreePreview: article.isFreePreview,
    }));
}

export function getMockCourseCards(): CourseCardDTO[] {
  return mockCourses
    .filter(
      (item) =>
        item.course.status === "PUBLISHED" && item.course.visibility === "PUBLISHED",
    )
    .sort((a, b) => a.course.sortOrder - b.course.sortOrder)
    .map((item) => toCard(item.course));
}

export function getMockCourseDetail(slug: string) {
  const entry = mockCourses.find((item) => item.course.slug === slug);
  if (!entry) return null;
  return {
    course: entry.course,
    articles: toListArticles(entry),
  };
}

export function getMockArticle(courseSlug: string, articleSlug: string) {
  const entry = mockCourses.find((item) => item.course.slug === courseSlug);
  if (!entry) return null;

  const sorted = entry.articles.slice().sort((a, b) => a.position - b.position);
  const articleIndex = sorted.findIndex((item) => item.slug === articleSlug);
  if (articleIndex === -1) return null;

  const article = sorted[articleIndex]!;
  const previous = articleIndex > 0 ? sorted[articleIndex - 1]! : null;
  const next = articleIndex < sorted.length - 1 ? sorted[articleIndex + 1]! : null;

  return {
    article: {
      id: article.id,
      title: article.title,
      slug: article.slug,
      contentMdx: article.contentMdx,
      videoUrl: article.videoUrl ?? null,
      position: article.position,
      isFreePreview: article.isFreePreview,
      course: {
        id: entry.course.id,
        name: entry.course.name,
        slug: entry.course.slug,
        authorId: entry.course.authorId,
        isFree: entry.course.isFree,
      },
    },
    previous: previous
      ? {
          id: previous.id,
          title: previous.title,
          slug: previous.slug,
          position: previous.position,
          isFreePreview: previous.isFreePreview,
        }
      : null,
    next: next
      ? {
          id: next.id,
          title: next.title,
          slug: next.slug,
          position: next.position,
          isFreePreview: next.isFreePreview,
        }
      : null,
    tocSource: sorted.map((item) => ({
      id: item.id,
      title: item.title,
      slug: item.slug,
      position: item.position,
      isFreePreview: item.isFreePreview,
    })),
  };
}

export function getMockCourseById(id: string) {
  const entry = mockCourses.find((item) => item.course.id === id);
  if (!entry) return null;
  return entry.course;
}

export function searchMockCourses({
  q,
  category,
  tag,
}: {
  q?: string;
  category?: string;
  tag?: string;
}) {
  const keyword = q?.toLowerCase();
  return mockCourses
    .filter((entry) => {
      const { course } = entry;
      if (!(course.status === "PUBLISHED" && course.visibility === "PUBLISHED")) {
        return false;
      }
      const matchesKeyword = keyword
        ? course.name.toLowerCase().includes(keyword) ||
          (course.highlight ?? "").toLowerCase().includes(keyword) ||
          course.tags.some((item) => item.toLowerCase().includes(keyword))
        : true;
      const matchesCategory = category ? course.category === category : true;
      const matchesTag = tag ? course.tags.includes(tag) : true;
      return matchesKeyword && matchesCategory && matchesTag;
    })
    .sort((a, b) => a.course.sortOrder - b.course.sortOrder)
    .map((entry) => toCard(entry.course));
}
