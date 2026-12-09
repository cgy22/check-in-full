# 我懂签到

通用签到系统（Supabase 版）。uni-app + Vue 3 客户端，Supabase Auth / PostgreSQL / PostgREST 后端，支持 H5 与 Android。

> 本仓库为专有软件，版权归作者所有，保留所有权利。未经书面许可，不得复制、分发、修改、再许可或用于商业用途。

---

## 一、项目简介

「我懂签到」是一个不绑定学校、公司或组织的通用签到工具。任何需要临时收集到场情况的场景，都可以用小组把参与人组织起来，由组长发起签到，成员在有效时间内完成签到，组长查看结果、出勤统计和补签审批。

项目已经脱离早期的校园演示场景，界面、文案和交互均按通用场景设计。

---

## 二、本次改版内容

- **品牌更名**：应用名称统一为「我懂签到」，移除旧学校名称、校徽式标识和校园文案。
- **账号注册简化**：注册表单只保留「用户名（选填）」「密码」「确认密码」。
  - 用户名留空时自动生成默认用户名。
  - 用户号由系统生成，登录、添加成员、注销账号都使用用户号。
  - 注册页不再询问入学年份或专业。
- **班级改为小组**：所有用户可见的位置统一使用「小组」「组长」「成员」。
- **新增按用户号添加成员**：除邀请码加入外，组长可以在小组详情中直接输入对方用户号，把已注册用户加入小组。
- **个人资料简化**：设置页只修改用户名与密码；成员列表、签到结果、出勤统计不再展示年级和专业。
- **README 与 AI 记录重写**：按当前通用签到版本重新整理。

### 兼容说明

数据库表结构和旧字段名保持不变，避免破坏已有数据。`profiles` 中仍有 `student_id`、`enrollment_year`、`major_code` 等历史字段，`classes` / `class_members` 等表名也继续沿用，但页面不再展示这些概念。注册时前端会写入兼容默认值，后端触发器仍按原规则校验，因此**已有账号和用户号不受影响**。

本次后端只新增了一个 RPC：

```text
add_class_member_by_student_id(p_class_id uuid, p_student_id text)
```

权限为 `authenticated`，只允许小组组长调用。

---

## 三、账号体系

- 注册时自动生成 **12 位数字用户号**，作为唯一登录账号。
- 用户名选填，2–50 个字符；留空时自动生成默认用户名。
- 密码至少 8 位，必须同时包含字母和数字，不能有空格。
- 没有邮箱、手机号或“忘记密码”入口；用户号丢失后无法找回。
- 注册成功后需要二次输入用户号确认，并勾选“已保存”才能进入应用。
- 支持修改用户名、修改密码、退出登录、注销账号。

> 用户号是登录与添加成员的唯一凭据。请提醒用户妥善保存。

---

## 四、小组

- 创建小组后，创建者自动成为**组长**。
- 每个小组有一个 8 位邀请码，有效期可选 1 小时、24 小时、7 天或 30 天。
- 成员可以通过邀请码加入小组。
- 组长还可以在小组详情中**按用户号添加成员**，无需邀请码。
- 组长可以查看成员、移除成员、发布签到、查看出勤、删除小组。
- 普通成员可以退出小组；组长不能退出，只能删除小组。

按用户号添加成员的规则：

1. 调用者必须是该小组组长。
2. 用户号必须是 12 位数字，且对应账号已注册、未注销。
3. 不能添加自己，也不能重复添加已在小组中的用户。
4. 添加成功后，会为该用户补建“未来未开始”签到活动的未签到记录；已开始或已结束的活动不追溯。

---

## 五、签到

- 组长只能为自己创建的小组发布签到。
- 两种时间模式：
  - 发布后立即开始，持续 1–10080 分钟。
  - 指定本地日期时间和 IANA 时区，由 PostgreSQL 转为 UTC。
- 签到方式：六位动态码、二维码、或两者同时启用。
- 动态码每 30 秒轮换；接受上一时间片，并标记为“上一轮码”。
- 同一时间片失败 5 次触发限流。
- 可选 1 km 地理范围校验，以发布者设备位置为圆心。
- 可选设备绑定；启用前会提示换机风险。
- 支持突击签到：开始前对参与者隐藏。
- 组长不参与签到，也不计入出勤统计。
- 未开始的活动可以删除，进行中的活动可以提前结束。

---

## 六、补签与统计

- 活动结束后，未签到成员可以提交 10–500 字补签申请，每人最多 3 次。
- 待审批申请可以撤回；组长可以批准或驳回，并填写备注。
- 批准后记录变为已签到（补签方式）；驳回保留未签到。
- 组长可以查看每场签到的结果、每个成员的出勤率、单个成员的历史明细。
- 支持导出 CSV：
  - H5：直接下载。
  - Android：复制到剪贴板。
- CSV 只包含用户号、用户名、签到状态、方式、时间、距离、设备、补签状态等通用字段，不再包含年级和专业。

---

## 七、技术栈与架构

| 层 | 技术 |
|---|---|
| 客户端 | uni-app、Vue 3、Composition API |
| 目标平台 | H5、Android App |
| 认证 | Supabase Auth（GoTrue） |
| 数据库 | Supabase PostgreSQL |
| 数据访问 | PostgREST RPC + 严格 RLS |
| 边缘函数 | Supabase Edge Function（Turnstile 校验） |
| 人机验证 | Cloudflare Turnstile |
| 手机端桥接 | 隐藏 web-view + 同源代理 / Cloudflare Worker |
| 二维码 | 内置编码器 |
| CSV | 纯前端生成 |

所有业务写操作都通过 `SECURITY DEFINER` RPC 完成，客户端不持有 `service_role`。动态签到码由服务端密钥派生，客户端只上传 `SHA-256(event_id | user_id | code)`。

---

## 八、快速开始

### 环境要求

- HBuilderX（Vue 3 / uni-app）
- 一个 Supabase 项目
- 一个 Cloudflare Turnstile Widget 与 Secret
- Android 桥接所需的 Cloudflare Worker 或同源 PHP 代理

### 运行 H5

1. 用 HBuilderX 导入本目录。
2. 修改 `utils/config.js` 中的 `SUPABASE_URL`、`SUPABASE_ANON_KEY`、`TURNSTILE_SITE_KEY`、`BRIDGE_BASE`、`CAPTCHA_URL`。
3. 运行到浏览器。
4. 注册一个账号，创建一个小组，再注册第二个账号加入小组，验证签到与补签流程。

### 运行 Android

1. 在 `manifest.json` 中设置 DCloud AppID、应用名称、图标和启动图。
2. 启用 `Barcode` 与 `Geolocation` 模块。
3. 连接真机运行，或使用云打包。
4. 验证相机扫码、定位权限、桥接请求和剪贴板导出。

---

## 九、数据库部署

在 Supabase SQL Editor 中按顺序执行：

```text
supabase/sql/01_schema.sql
supabase/sql/02_functions.sql
supabase/sql/03_rls_grants_seed.sql
supabase/sql/04_verify.sql
```

如果数据库是在 `captcha_tickets` 还没有 `create_checkin` 用途时创建的，再执行：

```text
supabase/sql/05_fix_captcha_purpose.sql
```

本次改版**不需要改表结构**。已有环境只需重新执行：

```text
02_functions.sql   -- 新增 add_class_member_by_student_id
03_rls_grants_seed.sql -- 为新 RPC 授权
```

`03` 会写入 12 条兼容字典数据（`public.majors`）。即使界面不再展示专业，注册触发器仍会读取该字典，请不要删除。

### Edge Function

```bash
supabase functions deploy captcha-verify --no-verify-jwt
supabase secrets set TURNSTILE_SECRET=<turnstile-secret>
```

### 手机端桥接

将 `deploy/` 下的文件上传到与 `BRIDGE_BASE` 对应的目录：

```text
bridge.html
captcha.html
uni.webview.js
```

桥接只转发当前用户 JWT，不替代服务端鉴权。

### H5 部署

Supabase 版的 H5 线上地址为：

```text
https://dornhub.eu.org/checkin/
```

`manifest.json` 中的 `h5.publicPath` 与 `h5.router.base` 均应为 `/checkin/`。构建完成后，将 `unpackage/dist/build/web` 的完整产物上传到该子路径。

> 说明：`utils/config.js` 中的 `BRIDGE_BASE` / `CAPTCHA_URL` 指向 `.private/check-in/`，那是 App 端桥接文件目录，与 H5 站点路径 `/checkin/` 无关，不需要随这次 H5 迁移修改。

---

## 十、目录结构

```text
.
├── App.vue
├── main.js
├── manifest.json
├── pages.json
├── components/
│   ├── ActionSheet.vue
│   ├── AppHeader.vue
│   ├── BridgeHost.vue
│   ├── CheckinCard.vue
│   ├── ClassCard.vue
│   ├── MicaCard.vue
│   └── TurnstileGate.vue
├── composables/
│   ├── useAuth.js
│   └── useCaptcha.js
├── pages/
│   ├── launch/
│   ├── auth/
│   ├── index/
│   ├── profile/
│   ├── class/        # 页面路径沿用 class，界面统一称“小组”
│   ├── checkin/
│   └── appeal/
├── utils/
├── supabase/
│   ├── sql/
│   └── functions/captcha-verify/
├── deploy/
├── docs/             # 历史设计记录，部分术语可能仍是旧版
└── README.md
```

---

## 十一、安全说明

- 数据库 RLS 全量开启，业务表禁止客户端直接写入。
- 所有写操作走 `SECURITY DEFINER` RPC。
- 签到码明文不落库，只保存哈希。
- 动态码密钥、密码盐等敏感数据只允许服务端函数读取。
- `service_role` 永远不要放进前端配置。
- 按用户号添加成员只能由组长调用，服务端会再次校验组长身份。

---

## 十二、版权与许可

Copyright © 2026. All rights reserved.

本仓库及其全部文件为专有软件。未经版权所有者书面许可，任何人不得复制、分发、再许可、修改、发布或将本项目用于商业用途。第三方资源的版权与许可见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
