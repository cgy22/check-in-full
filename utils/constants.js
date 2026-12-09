// utils/constants.js
// 仅保留界面使用的通用常量。账号资料中仍有少量历史兼容字段，
// 它们只参与服务端校验，不在任何页面展示。
export const DEFAULT_ACCOUNT_MAJOR_CODE = '01'
export const DEFAULT_ACCOUNT_NAME_PREFIX = '用户'

export const INVITE_VALIDITY_OPTIONS = [
  { label: '1 小时', seconds: 3600 },
  { label: '24 小时', seconds: 86400 },
  { label: '7 天', seconds: 604800 },
  { label: '30 天', seconds: 2592000 }
]

export const CHECKIN_TABS = [
  { key: 'active', label: '正在签到' },
  { key: 'upcoming', label: '未开始' },
  { key: 'ended', label: '已结束' }
]

export const ENDED_FILTERS = [
  { key: 'all', label: '全部' },
  { key: 'present', label: '已签到' },
  { key: 'absent', label: '未签到' }
]

export const DEFAULT_AVATAR_TEXT = '签'
