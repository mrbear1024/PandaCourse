# Pandacourse 源码解析

本文件基于仓库当前实现，对 Pandacourse 知识付费平台的设计思路、目录职责、核心流程与扩展点进行梳理，帮助阅读者快速理解整体架构与关键模块。

## 1. 系统总览

- **定位**：面向创作者的知识付费平台原型，覆盖课程展示、购买、学习、用户中心等完整链路。
- **框架**：Next.js 14 App Router（Server/Client Components）、TypeScript、TailwindCSS + shadcn/ui、Prisma、NextAuth。
- **运行模式**：
  - 当 `.env` 未配置 `DATABASE_URL` 时退化为演示模式，读取 `src/data/mock-courses.ts` 中的静态课程数据，仅支持浏览。
  - 配置数据库并执行 Prisma 迁移/种子脚本后，启用 PostgreSQL 持久化，所有下单、登录、支付能力生效。
- **领域范围**：课程目录与详情、章节学习（含 MDX 渲染）、用户注册登录、订单/支付流程（MOCK/微信/支付宝/Stripe 抽象）、已购课程中心、支付回调入口等。

## 2. 技术栈与关键依赖

- **Next.js 14**：App Router、动态路由、Server Actions、Suspense 等特性贯穿主流程。
- **Prisma ORM**：封装数据库访问与数据模型（`prisma/schema.prisma`）。通过 `src/lib/db.ts` 管理 Prisma Client 单例。
- **NextAuth Credentials Provider**：实现账号密码登录，`src/lib/auth.ts` 封装 session 读取与加密工具。
- **TailwindCSS + shadcn/ui**：构建 UI 组件体系，`src/components/ui` 下存放基础组件。
- **MDX 管线**：通过 `next-mdx-remote/rsc` + remark/rehype 插件（`src/lib/mdx.ts`）生成文章内容与 TOC。
- **支付能力**：`src/lib/payments.ts` 抽象统一接口，内部接入微信 H5（`src/lib/payments/wechat.ts`）并预留 Stripe/支付宝。
- **Zod**：`src/lib/validators.ts` 定义接口输入校验。
- **Bcrypt**：密码哈希（注册与种子脚本）。

## 3. 目录地图

```
├── src/
│   ├── app/                    # Next.js 页面与 API Route Handlers
│   │   ├── api/                # 服务端接口：课程、订单、支付、用户等
│   │   ├── auth/               # 登录 / 注册（Client Components）
│   │   ├── checkout/           # 结算中心与结果页
│   │   ├── course/[slug]/      # 课程详情、目录、阅读页
│   │   ├── me/                 # 用户中心（已购课程）
│   │   ├── layout.tsx          # 全局布局（Header/Footer）
│   │   ├── page.tsx            # 首页
│   │   └── globals.css         # 全局样式
│   ├── components/             # UI 组件与业务组件
│   ├── data/                   # 演示模式用 mock 数据
│   ├── lib/                    # 领域服务、工具、支付、权限、限流等
│   └── types/                  # 类型补充（NextAuth 扩展）
├── prisma/                     # 数据模型 & 种子脚本
└── docs/                       # 其他辅助文档
```

## 4. 分层结构与运行时架构

| 层级            | 说明 |
| --------------- | ---- |
| **界面层**      | App Router 页面（Server Components）+ client 组件（表单、交互）。负责数据获取与 UI 组合。 |
| **接口层**      | `src/app/api/**` 实现 REST 风格 route handlers，承载输入校验、权限判断、调用服务层。 |
| **领域服务层**  | `src/lib/services/*.ts` 聚合业务逻辑（课程、订单、用户），隐藏数据源差异（Prisma vs Mock）。 |
| **基础设施层**  | Prisma 数据访问、支付渠道适配器、认证、权限、限流、错误处理等通用模块。 |
| **数据层**      | PostgreSQL（生产模式）或内存 mock（演示模式），通过 `isDatabaseAvailable()` 动态切换。 |

Server Components 直接调用服务层（无需明示 API 调用），而 Client Components 与外部系统交互（下单、确认支付）通过接口层完成。

## 5. 关键模块说明

### 5.1 页面与路由

- **首页 `src/app/page.tsx`**：异步 Server Component，调用 `listPublishedCourses` 拉取精选/全部课程，并通过 Prisma 查询当前用户的 `enrollment` 状态决定“已购”标记。Suspense + Skeleton 支撑流畅加载。
- **课程详情 `src/app/course/[slug]/page.tsx`**：服务端渲染课程信息，使用 `canViewCourse` 校验可见性，并根据 `getUserEnrollment` 判断按钮文案（购买/进入学习）。
- **课程目录 & 阅读**：`content/page.tsx` 展示章节列表，`read/[article]/page.tsx` 渲染单章内容，调用 `canReadArticle` 控制授权，利用 `MarkdownContent`（Suspense 包裹）加载 MDX。
- **认证页面**：`auth/login`、`auth/register` 为 Client Components，调用 `/api/auth/**` 接口并与 NextAuth 协作完成 session 建立。
- **结算流程**：`checkout/page.tsx` 加载课程摘要并渲染 `CheckoutPaymentForm`（Client 组件）。支付完成后跳转到 `checkout/success`，失败时 `checkout/fail`。
- **用户中心 `me/courses/page.tsx`**：服务端读取当前用户，未登录则重定向登录页，已登录调用 `listPurchasedCourses` 展示课程网格。

### 5.2 API Route Handlers

- **认证**：
  - `/api/auth/register`：速率限制 → Zod 校验 → `registerUser` → 新用户返回。
  - `/api/auth/login`：速率限制 → 校验 → `verifyCredentials` → 返回用户信息（供 Client 端决定下一步）。
  - `/api/auth/[...nextauth]`：包装 NextAuth handler。
- **课程**：
  - `/api/courses`：分页检索，支持关键字/分类/标签过滤（Zod 校验）。
  - `/api/courses/[slug]`：返回课程详情 + 章节列表 + 用户是否已购状态。
- **个人数据**：`/api/me/courses` 返回当前用户已购课程（演示模式回退 mock）。
- **订单/支付**：
  - `/api/checkout/create`：检查登录、环境、权限、课程状态 → `createOrder` + `createPayment`。
  - `/api/checkout/confirm`：确认订单支付结果，`confirmPayment` 内部按 Provider 查询状态；成功后 `markOrderPaid` 发放 Enrollment。
  - `/api/orders/[id]`：对订单详情做权限校验（本人或管理员）。
  - `/api/payments/wechat/notify`：接收微信支付回调，完成验签、payload 解密、订单状态更新。

所有 handler 默认使用 `AppError` + `jsonError` 统一错误结构，便于前端处理。

### 5.3 领域服务

- **课程服务 `src/lib/services/course-service.ts`**：
  - `listPublishedCourses`、`getCourseDetailBySlug`、`getCourseArticleBySlug` 等函数内部先检查 `isDatabaseAvailable()`，再决定走 Prisma 查询或 mock 数据。
  - 提供 `getUserEnrollment`、`listPurchasedCourses`、`findCourseById` 等辅助查询，支撑购买、目录展示、权限判断。
- **订单服务 `src/lib/services/order-service.ts`**：
  - `createOrder` 在事务中创建订单、订单项与支付记录，并处理幂等（idempotencyKey）。
  - `markOrderPaid` 更新订单 & 支付状态，并创建/更新 `Enrollment`。
  - 所有函数都在缺少数据库配置时抛出 `AppError`，避免误调用。
- **用户服务 `src/lib/services/user-service.ts`**：
  - 负责注册流程中的邮箱规范化、昵称生成、用户名去重、密码哈希等。
  - 无数据库时直接抛出错误以提示演示模式。

### 5.4 认证、Session 与权限

- `src/lib/auth.ts` 封装 NextAuth `authOptions`、`getCurrentUser`、注册/登录校验逻辑，明确 session token 中携带的 `id/role/nickname/email`。
- `src/types/next-auth.d.ts` 扩展 NextAuth 类型定义，使 `session.user` 带有 `id/role/nickname`。
- `src/lib/acl.ts` 实现角色判断（Admin/Author/User）以及课程/文章访问判断，供页面与 API 共用，确保前后端一致。

### 5.5 支付抽象

- `src/lib/payments.ts` 将下单与确认流程抽象成 Provider 分支，统一返回结果结构，便于前端组件做模式切换。
- `src/lib/payments/wechat.ts` 实现微信 H5 支付所需的配置校验、签名、请求封装、回调验签与数据解密，所有凭据从环境变量读取并在运行时转换换行符。

### 5.6 Mock 数据与回退策略

- `src/lib/env.ts#isDatabaseAvailable` 简单判断环境变量是否存在，驱动全局降级。
- `src/data/mock-courses.ts` 提供课程、章节与文章内容的内存实现，并暴露查找/搜索函数，使演示模式下的行为与真实模式尽量一致。
- 首页、课程详情、已购课程等页面均通过服务层函数自动切换，无需在 UI 代码里写条件。

### 5.7 工具与基础设施

- **错误模型**：`AppError`（自定义 code/status/message），`jsonError` 根据错误类型输出统一 JSON。
- **HTTP 工具**：`getClientIp` 从请求头推断客户端 IP，结合 `rate-limit` 实现简单的滑动窗口限制。
- **限流**：`hitRateLimit` 使用内存 Map 统计命中次数，`getClientKey` 支持组合 IP + 场景前缀。
- **MDX 渲染**：`compileArticleMdx` 装配 remark/rehype 插件（slug、自动链接、Prism 高亮、sanitize、TOC 生成），前端通过 Suspense 渲染。
- **格式化**：`format.ts` 提供金额、日期、时长等格式化函数。

## 6. 数据模型概要（Prisma）

位于 `prisma/schema.prisma`，核心实体：

- `User`：包含 email、nickname、role、userName 等，并与 `Course`（作者）、`Enrollment`、`Order` 建立关联。
- `Course`：记录价格、状态、可见性、标签、总课时/时长，`articles` 子表存储章节信息（含 `isFreePreview` 字段）。
- `Order` / `OrderItem` / `Payment`：封装支付数据，支持多 Provider、幂等键、支付流水号等。
- `Enrollment`：连接用户与课程，在 `markOrderPaid` 后创建避免重复购买。

`prisma/seed.ts` 初始化管理员/讲师/用户三类账号，导入课程与章节，模拟已购订单，方便验证全流程。

## 7. 核心业务流程

### 7.1 课程浏览与详情

1. 首页加载：Server Component 并行调用 `fetchFeaturedCourses`/`fetchAllCourses`（内部循环分页），在 Prisma 下追加 `enrollment` 查询标记已购。
2. 课程详情：`getCourseDetailBySlug` 查询课程 & 章节；`canViewCourse` 校验可见性；`BuyButton` 根据是否已购/免费决定后续行为。
3. 演示模式：所有查询走 mock 数据，页面底部提示数据库未配置。

### 7.2 用户注册与登录

1. Client 表单提交 → `/api/auth/register`（速率限制 + `registerSchema` 校验）。
2. `registerUser` 哈希密码、生成 `userName`，写入数据库。
3. 注册成功后自动调用 `signIn`（credentials）拉起 NextAuth session。
4. 登录流程类似，通过 `verifyCredentials` 检验密码。

### 7.3 下单与支付

1. `CheckoutPaymentForm` 或 `BuyButton` 提交 `/api/checkout/create`。
2. Handler 验证环境、课程状态、权限 → `createOrder` 事务写入订单+支付记录。
3. 调用 `createPayment`：MOCK 立即返回成功；微信/支付宝返回跳转链接；Stripe 预留 Checkout URL。
4. 若需外部跳转，前端组件展示“等待确认”状态，并调用 `/api/checkout/confirm` 完成最终确认。
5. `confirmPayment` 查询渠道订单：微信调用 `queryWechatPayment`，成功则 `markOrderPaid` → Enrollment upsert。
6. 成功页 `checkout/success` 再次查询订单状态并展示结果（数据库缺失时友好提示）。

### 7.4 课程学习体验

1. 用户访问 `/course/[slug]/content` 获取章节列表，`canReadArticle` 用于标记“试读/需购买”状态。
2. 阅读页 `/course/[slug]/read/[article]`：服务端确认权限，未授权重定向回详情页。
3. 渲染文章时调用 `MarkdownContent`（Suspense + 异步 Server Component）编译 MDX、生成目录，右侧 `SidebarToc` 提供章节导航并控制试读章节的禁用态。

## 8. UI 组件体系

- **基础组件**：`src/components/ui` 从 shadcn/ui 移植，提供 `Button`、`Input`、`Badge`、`Card` 等常用元素。
- **业务组件**：
  - `CourseCard` / `CourseGrid` 展示课程列表。
  - `BuyButton` 封装购买逻辑，兼容已购/未购/跳转模式。
  - `CheckoutPaymentForm` 集成多支付方式、状态提示、确认流程。
  - `SidebarToc`、`MarkdownRenderer` 为学习场景提供阅读体验。
  - `EmptyState`、`skeletons.tsx` 提供通用空状态与骨架屏。

UI 层大量使用 Tailwind utilities，通过 `cn`（`src/lib/utils.ts`）整合动态 className。

## 9. 错误处理与观测

- 统一错误抛出 `AppError`，接口层通过 `jsonError` 序列化。默认错误码包括权限、速率限制、支付失败、数据库未配置等。
- 关键接口带有速率限制（注册/登录/下单），防止爆破或重复调用。
- 认证事件与部分支付异常使用 `console` 日志，便于本地调试；生产可扩展为结构化日志。

## 10. 配置、脚本与运行

- **环境变量**：见 `README.md` 与 `.env.example`。尤其需要 `DATABASE_URL`、`NEXTAUTH_SECRET`、微信支付相关凭据。
- **npm Scripts**：
  - `npm run prisma:generate/migrate/seed` 管理数据库。
  - `npm run dev/build/start/lint` 常规开发命令。
- **演示模式提示**：跨页面检测 `isDatabaseAvailable()` 并显示禁用购买的文案，避免误解。

## 11. 扩展建议

1. **后台管理端**：在 `src/app/(dashboard)` 或类似命名空间新增课程/订单管理页面，配合新的服务函数与权限控制。
2. **真实支付接入**：补充 Stripe/支付宝实际请求签名与回调处理，将 `MOCK` 用于开发环境。
3. **速率限制与审计**：将内存限流替换为 Redis 或 Upstash，并记录操作日志。
4. **测试体系**：引入 Vitest/Jest 做单元测试，Playwright 做关键流程 E2E（注册、下单、阅读）。
5. **部署**：编写 Dockerfile/compose，封装数据库与应用服务。可结合 CI/CD 自动执行 migrate & seed。

通过以上结构，读者可以沿着“页面 → 接口 → 服务 → 数据模型”的路径逐层深入，迅速定位逻辑归属并完成定制化开发。
