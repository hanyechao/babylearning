# 小芽启蒙 (xiaoya-edu) — 项目入口

> 开发唯一真相源：`docs/PRD.md`（详细 PRD v1.0）。任何冲突以该文档为准。

## 快速启动

```bash
# 1. 启动本地数据库（PostgreSQL + Redis）
sudo service postgresql start
sudo service redis-server start

# 2. 安装依赖
pnpm install

# 3. 迁移 + 灌种子数据
pnpm prisma:migrate
pnpm seed

# 4. 跑通冒烟链路（注册→建档→任务→答题→芽币→对账）
pnpm smoke

# 5. 起开发服务
pnpm dev:api     # http://localhost:3000
pnpm dev:web     # http://localhost:5173
```

## 技术栈

- Monorepo (pnpm workspace): `apps/{api,web,worker,admin}` + `packages/{shared,ui}`
- 后端：NestJS 10 + TypeScript + Prisma 5
- DB：PostgreSQL 16 + Redis 7
- 前端：Vue 3 + Vite 5 + Pinia；游戏渲染 PixiJS 8

## 开发红线（禁止事项）

1. 禁止业务代码直接写 `point_ledgers`，芽币发放唯一入口 `PointService.grant`
2. 禁止 C 端响应下发 `answer` / `explanation` 字段
3. 禁止儿童端依赖 `requireAuth` 的家长接口判断锁定态
4. 禁止用 `message` 文本判断错误语义，统一用结构化 `code`
5. 禁止浮点存虚拟货币，一律 `integer`
6. 禁止 `upsert` 时 `update:{}` 漏写字段（seed 必须同步关键字段）
7. 业务日用 `Asia/Shanghai` 计算，禁止用 UTC 日期当业务日
8. 验收脚本中 `500` 一律视为失败，不得自证通过
9. 禁止接入真实货币支付、随机抽取、充值提现转赠（V1）
10. 禁止 C 端任何文件上传（头像仅预置）

## 目录

- `apps/api/src` — 后端业务模块，按领域分 `modules/{auth,child,content,task,answer,game,point,mall,growth,parent,admin}`
- `apps/api/src/common` — guards / interceptors / filters / decorators / idempotency
- `apps/api/prisma` — schema.prisma + migrations + seed
- `packages/shared/src` — 前后端共享 enums / types / constants
- `test/` — 冒烟脚本、E2E、factories
