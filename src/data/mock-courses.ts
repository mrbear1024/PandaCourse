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
