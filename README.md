# 我懂签到 — DCloud / uniCloud 版

通用签到系统（DCloud 版）。uni-app + Vue 3 客户端，后端运行在 **uniCloud 支付宝云**，支持 H5 与 Android。

> 本仓库为专有软件，版权归作者所有，保留所有权利。未经书面许可，不得复制、分发、修改、再许可或用于商业用途。

---

## 一、项目简介

「我懂签到」是一个不绑定学校、公司或组织的通用签到工具。组长创建小组、邀请成员，发起一场有明确时间窗的签到；成员使用动态码或二维码完成签到；活动结束后可以补签、查看出勤并导出 CSV。

本项目已脱离早期的校园演示场景，界面、文案和交互均按通用场景设计，并与 Supabase 版保持相同的产品范围。

---

## 二、本次改版内容

- **品牌更名**：应用名称统一为「我懂签到」，移除旧学校名称、校徽式标识和校园文案。
- **账号注册简化**：注册表单只保留「用户名（选填）」「密码」「确认密码」。
  - 用户名留空时自动生成默认用户名。
  - 用户号由云端生成，登录、添加成员、注销账号都使用用户号。
  - 注册页不再询问入学年份或专业。
- **班级改为小组**：所有用户可见的位置统一使用「小组」「组长」「成员」。
- **新增按用户号添加成员**：除邀请码加入外，组长可以在小组详情中直接输入对方用户号，把已注册用户加入小组。
- **个人资料简化**：设置页只修改用户名与密码；成员列表、签到结果、出勤统计不再展示年级和专业。
- **README 与 AI 记录重写**：按当前通用签到版本重新整理。

### 兼容说明

云数据库集合、字段名和云函数名保持不变，避免破坏已有数据。`vu_accounts` 中仍有 `student_id`、`enrollment_year`、`major_code` 等历史字段，集合名也继续使用 `vu_classes` / `vu_members`，但页面不再展示这些概念。注册和资料更新时前端会写入兼容默认值，**已有账号和用户号不受影响**。

本次后端只新增了一个方法：

```text
add_class_member_by_student_id({ p_class_id, p_student_id })
```

位于 `uniCloud-alipay/cloudfunctions/valencia-checkin/classes.js`，只允许小组组长调用。

---

## 三、账号体系

- 注册时由云端自动生成 **12 位数字用户号**，作为唯一登录账号。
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
4. 添加成功后，对方会出现在成员列表；未来活动在读取名单时会按 roster_at 和加入区间判断是否应签，未签到记录按需合成，已开始或已结束的活动不追溯。

---

## 五、签到

- 组长只能为自己创建的小组发布签到。
- 两种时间模式：
  - 发布后立即开始，持续 1–10080 分钟。
  - 指定本地日期时间和时区，由云函数转为 UTC。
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
| 后端 | uniCloud 支付宝云 |
| 云函数 | `valencia-checkin`（Node.js） |
| 数据库 | uniCloud 云数据库 |
| 认证 | 云函数签发并校验会话 token |
| 密码 | 服务端 `scrypt` 加盐摘要 |
| 人机验证 | 云函数生成的图片验证码 |
| 二维码 | 内置编码器 |
| CSV | 纯前端生成 |

H5 与 Android 都通过 `uniCloud.callFunction` 调用 `valencia-checkin`。集合权限禁止客户端直接读写，所有业务操作在云函数中完成鉴权、角色校验和数据校验。

签到状态、动态码和时间片都以云函数服务器时间为准；绝对时间发布时按所选时区转换。客户端只提交 `SHA-256(event_id | user_id | code)`。

---

## 八、快速开始

### 环境要求

- HBuilderX（Vue 3 + uniCloud）
- 一个可用的支付宝云空间
- 如需发布 Android，需要对应的 DCloud AppID 和签名证书

### 导入与运行

1. 用 HBuilderX 导入本目录。
2. 将 `uniCloud-alipay` 关联到目标云空间。
3. 右键 `uniCloud-alipay/database`，选择**初始化云数据库**；这会创建 13 个 `vu_` 前缀集合，并导入 `vu_majors` 的兼容字典数据。
4. 上传 `uniCloud-alipay/cloudfunctions/valencia-checkin` 云函数。
5. 运行 H5，或连接 Android 真机运行。

首次打开后，注册两个账号：

- 账号 A 创建小组，复制邀请码；
- 账号 B 用邀请码加入；
- 账号 A 发布签到；
- 账号 B 输入动态码完成签到；
- 活动结束后测试补签、审批和出勤导出；
- 再测试组长在小组详情中按用户号添加账号 B。

### H5 发布

DCloud 版的 H5 线上地址为：

```text
https://dornhub.eu.org/check-in/
```

1. HBuilderX → **发行 → 网站-H5**，产物在 `unpackage/dist/build/web`。
2. 将完整产物上传到 `/check-in/` 子路径。
3. `manifest.json` 的 `h5.publicPath` 与 `h5.router.base` 均应为 `/check-in/`。
4. 将 `dornhub.eu.org` 加入云空间的 **Web 安全域名**。

### Android 发布

1. 在 `manifest.json` 中设置 DCloud AppID、应用名称、图标和启动图。
2. 启用 `Barcode` 与 `Geolocation` 模块。
3. 使用**发行 → 原生 App 云打包**，选择 Android。
4. 在真机验证相机扫码、定位权限、云函数调用和剪贴板导出。
5. 覆盖安装时必须保留原包名和签名证书。

每次发布前，同步更新 `utils/config.js` 中的 `APP_VERSION` 与 `static/version.json`。

---

## 九、云端部署

### 数据库

`uniCloud-alipay/database` 中的集合：

```text
vu_accounts       账号与资料
vu_student_ids    用户号索引
vu_sessions       登录会话
vu_majors         兼容字典（请勿删除）
vu_classes        小组
vu_members        小组成员
vu_invites        邀请码
vu_events         签到活动
vu_records        签到记录
vu_appeals        补签申请
vu_captcha        人机验证
vu_captcha_rates  验证限流
vu_audit          审计日志
```

本次改版**不需要修改集合结构**。已有环境只需重新上传云函数，让 `add_class_member_by_student_id` 生效。

### 云函数

```text
uniCloud-alipay/cloudfunctions/valencia-checkin/
├── index.js      方法注册与鉴权入口
├── accounts.js   注册、登录、资料、密码、注销
├── classes.js    小组、成员、按用户号添加
├── events.js     签到活动、动态码、记录
├── appeals.js    补签审批
└── store.js      数据库适配、校验、事务
```

上传后，在 HBuilderX 运行控制台选择云函数连接，确认登录和验证码正常。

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
│   ├── CaptchaGate.vue
│   ├── CheckinCard.vue
│   ├── ClassCard.vue
│   └── MicaCard.vue
├── composables/
│   └── useAuth.js
├── pages/
│   ├── launch/
│   ├── auth/
│   ├── index/
│   ├── profile/
│   ├── class/        # 页面路径沿用 class，界面统一称“小组”
│   ├── checkin/
│   └── appeal/
├── utils/
├── uniCloud-alipay/
│   ├── cloudfunctions/valencia-checkin/
│   └── database/
├── docs/             # 历史设计记录，部分术语可能仍是旧版
└── README.md
```

---

## 十一、安全说明

- 云数据库集合权限禁止客户端直接读写。
- 所有业务操作在云函数内校验登录状态、角色和数据归属。
- 密码使用 `scrypt` 加盐摘要存储。
- 签到码明文不落库，只保存哈希。
- 人机验证票据一次性使用，并绑定操作用途与账号。
- 按用户号添加成员只能由组长调用，云函数会再次校验组长身份。

---

## 十二、版权与许可

Copyright © 2026. All rights reserved.

本仓库及其全部文件为专有软件。未经版权所有者书面许可，任何人不得复制、分发、再许可、修改、发布或将本项目用于商业用途。第三方资源的版权与许可见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
