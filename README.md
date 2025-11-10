# Pandacourse 知识付费平台

基于 Next.js 14 + Prisma + Tailwind 的全栈知识付费平台原型，涵盖课程展示、购买与学习体验。当前实现覆盖首页、课程详情、学习阅读页、结算流程、用户中心与核心 API/数据模型。

## 技术栈

- Next.js 14（App Router, Server Components, TypeScript）
- TailwindCSS + shadcn/ui 组件库 + lucide-react 图标
- Prisma ORM（PostgreSQL）
- NextAuth（Credentials Provider）
- Stripe/微信/支付宝 可插拔支付抽象（默认 MOCK）
- MDX 渲染：remark/rehype 管线 + Prism 代码高亮

## 快速开始

```bash
# 安装依赖
npm install

# 配置环境变量
cp .env.example .env
# 更新数据库、NextAuth 等配置

# 生成 Prisma Client
npm run prisma:generate

# 初始化数据库结构（需 Postgres）
npm run prisma:migrate

# 写入示例数据（包含管理端/讲师/学员账号）
npm run prisma:seed

# 启动开发服务器
npm run dev
```

> 未配置 `DATABASE_URL` 时，应用会自动回退到演示数据模式，仅可浏览课程，登录 / 下单等能力会被禁用。

### 微信支付 H5 配置

如需启用真实的微信 H5 支付，请在 `.env` 中补齐以下变量，并将微信商户侧回调地址指向 `/api/payments/wechat/notify`：

```
WECHAT_PAY_APP_ID=wx_xxx
WECHAT_PAY_MCH_ID=1234567890
WECHAT_PAY_SERIAL_NO=ABCDEF1234567890
WECHAT_PAY_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----"
WECHAT_PAY_NOTIFY_URL=https://your-domain.com/api/payments/wechat/notify
WECHAT_PAY_API_V3_KEY=32位APIv3密钥
WECHAT_PAY_PLATFORM_CERT="-----BEGIN CERTIFICATE-----\n...\n-----END CERTIFICATE-----"
```

> 私钥 / 平台证书可通过将换行替换为 `\n` 的方式写入环境变量。部署后请确保回调路由对公网可访问，否则微信支付无法推送结果通知。

### 支付宝回调配置

若在自有网关中集成支付宝，请在 `.env` 中配置 `ALIPAY_APP_ID`、`ALIPAY_PUBLIC_KEY`、`ALIPAY_PRIVATE_KEY`（可直接粘贴 Base64，一旦缺少 `-----BEGIN` 头部系统会自动补齐，也可用 `\n` 转义原始 PEM），并确保 `ALIPAY_RETURN_URL`、`ALIPAY_NOTIFY_URL` 分别指向 `/checkout/alipay/return` 与 `/api/payments/alipay/notify`。随后在支付宝开放平台登记相同的同步 / 异步回调地址，平台即可在发起 `alipay.trade.page.pay` 时生成带签名的跳转链接，并在收到 `TRADE_SUCCESS/FINISHED` 状态后更新订单。开发环境如缺少密钥，会自动跳转至 `/checkout/alipay/mock` 便于模拟流程。

默认示例账号：

| 角色 | 邮箱 | 密码 |
| --- | --- | --- |
| Admin | admin@pandacourse.dev | Passw0rd! |
| Author | author@pandacourse.dev | Passw0rd! |
| User | student@pandacourse.dev | Passw0rd! |

## 可用脚本

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动 Next.js 开发服务器 |
| `npm run build` | 构建生产版本 |
| `npm run start` | 运行生产服务器 |
| `npm run lint` | 执行 ESLint |
| `npm run prisma:generate` | 生成 Prisma Client |
| `npm run prisma:migrate` | 本地迁移（开发） |
| `npm run prisma:seed` | 执行 `prisma/seed.ts` |

## 目录结构

```
src/
  app/                # App Router 页面与 API route handlers
  components/         # UI 组件（含 shadcn 移植）
  lib/                # 领域服务、工具、验证器
  types/              # 类型声明扩展
prisma/
  schema.prisma       # 数据模型
  seed.ts             # 种子数据脚本
public/
  placeholder-*.svg   # 占位封面
```

## TODO / 后续规划

- [ ] 管理后台（课程增删改、章节排序、发布流程）
- [ ] 速率限制 & 操作日志统一化
- [ ] 支付 Provider 实际接入（Stripe、微信、支付宝）
- [ ] 上传接口与后台素材管理
- [ ] Dockerfile / docker-compose 一键部署
- [ ] E2E 测试与 Playwright 流程脚本

欢迎在此基础上扩展，完善后台管理与支付集成能力。
