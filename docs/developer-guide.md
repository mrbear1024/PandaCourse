# Pandacourse 开发者指南

本指南概述 Pandacourse 知识付费平台的架构、目录组织与核心业务流程，帮助新成员在最短时间内理解代码并继续迭代开发。

## 项目概览

- **技术栈**：Next.js 14（App Router、Server/Client Components、TypeScript）、TailwindCSS + shadcn/ui、Prisma ORM、NextAuth、MDX 渲染管线。
- **运行模式**：
  - 未配置数据库时使用 `src/data/mock-courses.ts` 的演示数据，仅可浏览。
  - 配置 `DATABASE_URL` 并执行迁移/种子脚本后，启用 Prisma/PostgreSQL 全量功能。
- **核心能力**：课程浏览、课程详情、学习阅读页、用户登录注册、结算下单、支付抽象（MOCK/微信/支付宝/Stripe 接口留）、个人中心。

## 目录与职责说明

```
├─ src/
│  ├─ app/                     # Next.js App Router 页面与 API Route Handlers
│  │  ├─ api/                  # Serverless API（订单、支付、课程、用户等）
│  │  ├─ auth/                 # 登录 / 注册页（Client Components）
│  │  ├─ checkout/             # 结算中心页面与结果页
│  │  ├─ course/[slug]/        # 课程详情页与学习页入口
│  │  ├─ me/                   # 用户中心（已购课程等）
│  │  ├─ layout.tsx            # 全局布局（Header/Footer/Providers）
│  │  ├─ page.tsx              # 首页（Server Component）
│  │  └─ globals.css           # Tailwind 入口与全局样式
│  │
│  ├─ components/              # UI 组件库 + 业务组件（按功能区分子目录）
│  │  ├─ checkout/             # 结算流程中的表单、状态组件
│  │  ├─ ui/                   # shadcn/ui 抽取组件
│  │  └─ …                     # 其它复用组件（course-card、price-tag 等）
│  │
│  ├─ lib/
│  │  ├─ services/             # 领域服务（课程、订单、用户）
│  │  ├─ payments/             # 支付渠道封装（微信 H5 等）
│  │  ├─ acl.ts                # 访问控制逻辑
│  │  ├─ auth.ts               # NextAuth session 封装
│  │  ├─ db.ts                 # Prisma Client 单例
│  │  ├─ env.ts                # 环境变量读取 + MOCK 模式判断
│  │  ├─ errors.ts             # AppError 统一错误模型
│  │  ├─ http.ts               # 请求上下文工具（IP 获取等）
│  │  ├─ rate-limit.ts         # 内存速率限制
│  │  ├─ validators.ts         # Zod 校验 schema
│  │  └─ utils.ts 等            # 通用工具
│  │
│  └─ data/mock-courses.ts     # 演示数据（无数据库时使用）
│
├─ prisma/
│  ├─ schema.prisma            # 数据模型定义（User/Course/Order/Payment/Article…）
│  └─ seed.ts                  # 种子脚本（账号、课程、订单示例）
│
├─ public/                     # 静态资源（占位图、图标）
└─ docs/                       # 项目文档（当前文件）
```

### 页面与路由

| 路径                           | 说明                                                         |
| ------------------------------ | ------------------------------------------------------------ |
| `/`                            | 首页，展示精选课程 + 全部课程列表                            |
| `/course/[slug]`               | 课程详情（Server Component），提供购买入口                   |
| `/course/[slug]/content`       | 学习阅读页，展示已购用户的课程内容                           |
| `/auth/login` / `/auth/register` | 登录/注册表单（Client Components + NextAuth API）           |
| `/checkout`                    | 结算中心（选择支付方式、发起支付、轮询支付状态）             |
| `/checkout/success` / `/fail`  | 支付结果页                                                   |
| `/me/courses`                  | 用户中心，展示已购课程                                       |

### API 目录（主要 handlers）

- `api/checkout/create`：创建订单 → 选择支付渠道 → 触发 `lib/payments.ts#createPayment`。
- `api/checkout/confirm`：确认支付状态 → 轮询或回调支付结果 → 更新订单。
- `api/payments/wechat/*`：微信相关通知或签名校验（占位/实现中）。
- `api/orders`, `api/me`, `api/courses`：提供课程、订单等数据访问接口。

## 核心业务流程

### 1. 课程数据加载

- `lib/services/course-service.ts` 封装课程查询与 mock 模式分支。
- 首页 (`app/page.tsx`) 通过 `listPublishedCourses` 拉取“精选课程”和“全部课程”，并结合 `prisma.enrollment` 判断是否已购。
- `course/[slug]/page.tsx` 加载课程详情 + 确认用户是否有权限查看。

### 2. 用户与权限

- `lib/auth.ts` 使用 NextAuth `getServerSession` 获取用户信息，封装 `getCurrentUser()`。
- `lib/acl.ts` 定义 `canViewCourse`、`canPreviewArticle` 等规则，供页面/API 复用。
- 未登录用户访问受限资源时通过 `redirect` 或返回 401。

### 3. 订单与支付

1. 前端点击 `BuyButton` 或 `CheckoutPaymentForm` → 调用 `/api/checkout/create`。
2. `create` handler 验证参数、检查课程状态、创建订单 (`lib/services/order-service.ts# createOrder`)。
3. `lib/payments.ts#createPayment` 根据 Provider（MOCK/WECHAT/ALIPAY/STRIPE）适配不同支付流程：
   - MOCK：直接返回成功。
   - WECHAT：调用 `lib/payments/wechat.ts` 发起 H5 支付，并写入预支付 ID。
4. 前端在组件中根据返回的 `redirectUrl`/`qrcodeUrl` 进行跳转或弹窗提示。
5. `/api/checkout/confirm` 负责轮询支付状态；对于微信支付会调用 `queryWechatPayment` 判断结果。
6. 支付成功后订单状态置为 `PAID`，触发 Enrollment 发放逻辑（`order-service` 内）。

### 4. Mock 数据模式

- `lib/env.ts#isDatabaseAvailable()` 判断是否配置了数据库。
- 模式为 MOCK 时：
  - `course-service`、`order-service` 等返回 `src/data/mock-courses.ts` 中的静态数据。
  - 登录/下单相关功能禁用，仅允许浏览。
  - 页面会提示“演示数据模式”。

## 数据模型摘要

`prisma/schema.prisma` 定义了核心实体：

- `User`（角色：Admin/Author/User）
- `Course`、`Article`（包含 `tags`、`totalLessons`、`totalDuration` 等字段）
- `Order`、`OrderItem`、`Payment`（支持多 Provider、记录支付状态）
- `Enrollment`（用户与课程的关系）
- `Session`、`Account`（NextAuth 默认表）

> 运行 `npm run prisma format` 可查看完整 schema。数据迁移通过 `prisma migrate dev` 管理。

## 开发与扩展指引

### 环境配置

1. `cp .env.example .env` 并填写：数据库、NextAuth、支付渠道、邮件等配置。
2. 数据库：PostgreSQL（本地可使用 Docker）。执行 `npm run prisma:migrate`、`npm run prisma:seed`。
3. 启动开发：`npm run dev`。

### 新增页面或路由

- 在 `src/app` 目录创建子文件夹，使用 `page.tsx`/`layout.tsx`/`loading.tsx` 等约定文件。
- App Router 默认支持 Server Component；若含交互，请在文件顶部声明 `"use client"`。

### 扩展领域服务

- 将业务逻辑集中在 `src/lib/services`，保证页面与 API handler 只调用服务层。
- 若新增领域（例如“讲师管理”），应创建 `lib/services/teacher-service.ts` 并暴露清晰函数。

### 接入新的支付渠道

1. 在 `lib/payments.ts` 中新增 provider 枚举分支。
2. 在 `lib/payments/<provider>.ts` 编写具体请求签名、回调解析函数。
3. 更新 checkout 前端组件以支持新 provider 的入口、跳转与确认流程。
4. 若需回调，新增 `app/api/payments/<provider>/notify/route.ts`。

### 编写/更新 Mock 数据

- 修改 `src/data/mock-courses.ts`，保持课程 `sortOrder` 与真实数据库中的顺序一致。
- 若某页面依赖额外字段，请同步更新 mock 数据结构。

### 常见开发任务

- **添加课程字段**：更新 `prisma/schema.prisma` → 迁移 → 调整 `course-service`、前端展示。
- **新增 API**：在 `src/app/api/<path>/route.ts` 中实现；复用 `AppError` 和 `jsonError` 统一处理。
- **修改权限**：调整 `lib/acl.ts` 中的逻辑，并编写对应的单元或集成测试。
- **格式与校验**：使用 `npm run lint` 确保 ESLint 通过；Zod schema 位于 `lib/validators.ts`。

## 调试与测试

- **速率限制**：`lib/rate-limit.ts` 在内存中实现简单的计数器，调试时可观察控制台日志。
- **日志**：默认使用 `console` 输出，生产环境可替换为结构化日志库。
- **测试策略**：
  - 单元测试尚未配置，可引入 Vitest/Jest。
  - 建议使用 Playwright 针对关键流程（登录、购买、学习）编写 E2E 用例。

## 进一步工作建议

- 完成微信/Stripe/支付宝真实接入，并将 `MOCK` provider 用于本地环境。
- 构建后台管理端（课程 CRUD、订单列表、支付追踪）。
- 引入缓存层（例如 Redis）替代内存速率限制，并存储微信支付回调数据。
- 引入 CI 管道：lint、测试、Prisma schema 校验、打包。
- 提供 Docker Compose 脚手架，简化部署与本地开发。

如有疑问，可先阅读 `README.md` 与本指南，再结合源码理解具体实现。欢迎在开发过程中按上述结构扩展功能并提交 PR。
