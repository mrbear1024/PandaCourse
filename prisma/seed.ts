import bcrypt from "bcrypt";
import {
  CourseStatus,
  OrderStatus,
  PaymentProvider,
  PaymentStatus,
  PrismaClient,
  UserRole,
  Visibility,
} from "@prisma/client";

const prisma = new PrismaClient();

async function seedUsers() {
  const passwordHash = await bcrypt.hash("Passw0rd!", 10);

  const [admin, author, learner] = await Promise.all([
    prisma.user.upsert({
      where: { email: "admin@pandacourse.dev" },
      update: { passwordHash },
      create: {
        email: "admin@pandacourse.dev",
        nickname: "Super Admin",
        passwordHash,
        role: UserRole.ADMIN,
      },
    }),
    prisma.user.upsert({
      where: { email: "author@pandacourse.dev" },
      update: { passwordHash },
      create: {
        email: "author@pandacourse.dev",
        nickname: "陈老师",
        passwordHash,
        role: UserRole.AUTHOR,
      },
    }),
    prisma.user.upsert({
      where: { email: "student@pandacourse.dev" },
      update: { passwordHash },
      create: {
        email: "student@pandacourse.dev",
        nickname: "学习者",
        passwordHash,
        role: UserRole.USER,
      },
    }),
  ]);

  return { admin, author, learner };
}

type ArticleSeed = {
  title: string;
  slug: string;
  position: number;
  isFreePreview?: boolean;
  readingTime: number;
  wordCount: number;
  contentMdx: string;
  coverUrl?: string;
  videoUrl?: string | null;
};

type CourseSeed = {
  name: string;
  slug: string;
  coverUrl: string;
  desc: string;
  highlight?: string;
  priceInCents: number;
  isFree?: boolean;
  status?: CourseStatus;
  visibility?: Visibility;
  category?: string;
  tags?: string[];
  sortOrder?: number;
  articles: ArticleSeed[];
};

function getCourseSeeds(authorId: string): CourseSeed[] {
  return [
    {
      name: "Next.js 14 全栈实战营",
      slug: "nextjs-fullstack-bootcamp",
      coverUrl: "/placeholder-course.svg",
      desc: "从 0 到 1 构建 Next.js 14 + Prisma + Stripe 的知识付费平台，涵盖从产品设计到部署上线的完整流程。",
      highlight:
        "循序渐进的项目驱动课程，配套代码片段、架构图与 Checklists，助你快速交付。",
      priceInCents: 24900,
      status: CourseStatus.PUBLISHED,
      visibility: Visibility.PUBLISHED,
      category: "Web 开发",
      tags: ["Next.js", "Prisma", "Stripe"],
      sortOrder: 1,
      articles: [
        {
          title: "开营：项目说明与环境准备",
          slug: "kickoff",
          position: 1,
          isFreePreview: true,
          readingTime: 8,
          wordCount: 1120,
          contentMdx: `## 课程简介

欢迎加入 **Next.js 全栈实战营**！本节将介绍课程产物、技术栈与验收标准，并带你完成基础环境搭建。

### 你将收获

- 完整的知识付费平台产品蓝图
- 本地开发环境与工具链配置
- 团队协作与代码规范约定`,
        },
        {
          title: "核心数据模型与 Prisma 设计",
          slug: "prisma-modeling",
          position: 2,
          readingTime: 12,
          wordCount: 1680,
          contentMdx: `## 统一数据语言

本节梳理课程、章节、订单、支付等核心模型，并通过 Prisma Schema 演示如何实现。

### 小结

确保所有查询默认过滤 \`deletedAt\`，为幂等与审计预留字段。`,
        },
        {
          title: "认证与权限：NextAuth + ACL",
          slug: "auth-and-acl",
          position: 3,
          readingTime: 14,
          wordCount: 2050,
          contentMdx: `## 支撑安全访问

通过 Credentials Provider 实现邮箱密码登录，封装 ACL 中间层确保页面与接口权限一致。

> 提示：务必为敏感接口添加速率限制与输入校验。`,
        },
        {
          title: "支付流程与 Webhook 幂等",
          slug: "payments-and-webhooks",
          position: 4,
          readingTime: 15,
          wordCount: 2100,
          contentMdx: `## 完整支付体验

模拟 Stripe Checkout 创建订单、确认支付、Webhook 回调与发放 Enrollment。`,
        },
        {
          title: "前端界面：课程展示到学习体验",
          slug: "frontend-experience",
          position: 5,
          readingTime: 18,
          wordCount: 2560,
          contentMdx: `## 设计系统与交互细节

构建课程卡片、详情页、目录导航与阅读体验，覆盖 Skeleton、空状态与响应式布局。`,
        },
        {
          title: "部署与一键启动",
          slug: "deployment",
          position: 6,
          readingTime: 10,
          wordCount: 1340,
          contentMdx: `## 打包上线

通过 Docker Compose 启动 Next.js + Postgres，配置环境变量与 Seed 脚本，实现一键启动。`,
        },
      ],
    },
    {
      name: "高效创作者的内容迭代手册",
      slug: "creator-iteration-handbook",
      coverUrl: "/placeholder-course.svg",
      desc: "定位、结构化、交付与迭代：打造可持续更新的知识产品体系。",
      highlight:
        "拆解内容增长飞轮，从读者调研到付费转换，一套流程支撑长期经营。",
      priceInCents: 15900,
      status: CourseStatus.PUBLISHED,
      visibility: Visibility.PUBLISHED,
      category: "创作与增长",
      tags: ["内容", "运营", "增长"],
      sortOrder: 2,
      articles: [
        {
          title: "认知搭建：为什么你需要飞轮",
          slug: "why-flywheel",
          position: 1,
          isFreePreview: true,
          readingTime: 7,
          wordCount: 980,
          contentMdx: `## 找到可持续的内容机制

通过案例拆解，理解内容飞轮的三个阶段与关键指标。`,
        },
        {
          title: "用户调研与课程定位",
          slug: "research-and-positioning",
          position: 2,
          readingTime: 10,
          wordCount: 1420,
          contentMdx: `## 收敛受众需求

利用访谈、问卷与数据指标描绘用户画像，确定课程核心价值。`,
        },
        {
          title: "结构化课程与迭代节奏",
          slug: "structuring-course",
          position: 3,
          readingTime: 12,
          wordCount: 1760,
          contentMdx: `## 设计升级路径

制定内容地图、迭代节奏与反馈采集机制，保障课程持续更新。`,
        },
        {
          title: "转化率优化与销售策略",
          slug: "conversion-optimization",
          position: 4,
          readingTime: 11,
          wordCount: 1600,
          contentMdx: `## 让价值被看见

结合落地页、试读章节与口碑传播，提升转化率与复购率。`,
        },
        {
          title: "学习体验与社群运营",
          slug: "learning-experience",
          position: 5,
          readingTime: 13,
          wordCount: 1890,
          contentMdx: `## 激活学员参与度

设计学习路径、交付节奏与社群互动机制，提升学习完成率。`,
        },
      ],
    },
    {
      name: "AI 驱动的知识付费增长实验室",
      slug: "ai-driven-growth-lab",
      coverUrl: "/placeholder-course.svg",
      desc: "结合 AI 工具打造内容生产、营销与运营的自动化工作流，让团队敏捷试验、快速验证。",
      highlight:
        "覆盖选题、写作、剪辑、客服与复盘的 AI 工具链，用数据闭环驱动增长。",
      priceInCents: 19900,
      status: CourseStatus.REVIEW,
      visibility: Visibility.UNLISTED,
      category: "AI 应用",
      tags: ["AI", "增长", "自动化"],
      sortOrder: 3,
      articles: [
        {
          title: "AI 工具地图与团队协作模式",
          slug: "ai-tooling",
          position: 1,
          isFreePreview: true,
          readingTime: 9,
          wordCount: 1320,
          contentMdx: `## 从工具到流程

梳理内容生产常见场景的 AI 助手，并演示协同工作方式。`,
        },
        {
          title: "自动化营销漏斗搭建",
          slug: "automated-funnel",
          position: 2,
          readingTime: 15,
          wordCount: 2100,
          contentMdx: `## 数据驱动的增长实验

利用 AI 生成文案、邮件与广告素材，快速验证创意与渠道。`,
        },
        {
          title: "AI 赋能教研：打造互动式课程",
          slug: "ai-course-design",
          position: 3,
          readingTime: 14,
          wordCount: 1980,
          contentMdx: `## 让课程更个性化

通过 AI 分析学员反馈、生成测验与自动化辅导建议。`,
        },
      ],
    },
  ];
}

async function seedCourses(authorId: string) {
  const courses = getCourseSeeds(authorId);

  for (const course of courses) {
    const { articles, ...courseData } = course;
    const totalLessons = articles.length;
    const totalDuration = articles.reduce(
      (acc, item) => acc + item.readingTime,
      0,
    );

    const existing = await prisma.course.findUnique({
      where: { slug: course.slug },
    });

    if (existing) {
      await prisma.article.deleteMany({ where: { courseId: existing.id } });
      await prisma.course.update({
        where: { id: existing.id },
        data: {
          authorId,
          ...courseData,
          totalLessons,
          totalDuration,
          articles: {
            create: articles.map((article) => ({
              ...article,
            })),
          },
        },
      });
    } else {
      await prisma.course.create({
        data: {
          ...courseData,
          totalLessons,
          totalDuration,
          authorId,
          articles: {
            create: articles.map((article) => ({
              ...article,
            })),
          },
        },
      });
    }
  }

  return prisma.course.findMany({
    where: { authorId },
    include: { articles: true },
    orderBy: { sortOrder: "asc" },
  });
}

async function seedEnrollment(learnerId: string, courseId: string) {
  await prisma.enrollment.upsert({
    where: {
      userId_courseId: {
        userId: learnerId,
        courseId,
      },
    },
    update: {},
    create: {
      userId: learnerId,
      courseId,
      source: "seed:mock-order",
    },
  });
}

async function seedOrder(learnerId: string, courseId: string, price: number) {
  const existingOrder = await prisma.order.findFirst({
    where: {
      userId: learnerId,
      status: OrderStatus.PAID,
      items: { some: { courseId } },
    },
  });

  if (existingOrder) {
    return existingOrder;
  }

  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) {
    throw new Error("Course not found when seeding order.");
  }

  const order = await prisma.order.create({
    data: {
      userId: learnerId,
      status: OrderStatus.PAID,
      provider: PaymentProvider.MOCK,
      currency: "CNY",
      totalInCents: price,
      items: {
        create: [
          {
            courseId,
            unitPrice: price,
            quantity: 1,
            title: course.name,
            coverUrl: course.coverUrl,
          },
        ],
      },
      payment: {
        create: {
          amountInCents: price,
          status: PaymentStatus.SUCCESS,
          provider: PaymentProvider.MOCK,
          providerTradeNo: `MOCK-${Date.now()}`,
          paidAt: new Date(),
        },
      },
    },
    include: { payment: true },
  });

  await seedEnrollment(learnerId, courseId);

  return order;
}

async function main() {
  console.log("🌱 Seeding database...");
  const { author, learner } = await seedUsers();
  const courses = await seedCourses(author.id);

  if (courses.length === 0) {
    throw new Error("No courses seeded.");
  }

  await seedOrder(learner.id, courses[0]!.id, courses[0]!.priceInCents);

  console.log("✅ Seed complete.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
