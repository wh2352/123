// 可见性与身份判定（纯函数，便于属性测试）
// 纯前端站点没有后端，这里的「权限」只是界面层控制，不做加密

export type Visibility = 'public' | 'private' | 'selected';

export interface VisibilityRule {
  visibility: Visibility;
  allow: string[];
  author: string;
}

export interface ViewableItem {
  visibility?: Visibility;
  allow?: string[];
  author?: string;
}

export const MAX_ALLOW = 20;
export const MAX_NAME = 12;
export const DISPLAY_VISITOR = '访客（本机）';

export const VISIBILITY_OPTIONS: { value: Visibility; label: string; hint: string }[] = [
  { value: 'public', label: '所有人可见', hint: '打开页面的人都能看到内容' },
  { value: 'private', label: '仅自己可见', hint: '只有作者本人能看到内容' },
  { value: 'selected', label: '指定的人可见', hint: '添加昵称后，把授权链接发给对方' },
];

/** 按字符截断，避免把 emoji 的代理对切断 */
function truncateName(value: string): string {
  return Array.from(value).slice(0, MAX_NAME).join('');
}

/** 昵称归一：去首尾空白、压缩中间空白、忽略大小写 */
export function normalizeName(name: string): string {
  return (name || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

export function samePerson(a: string, b: string): boolean {
  return normalizeName(a) === normalizeName(b);
}

export function sanitizeVisibility(value: unknown, fallback: Visibility = 'public'): Visibility {
  return value === 'public' || value === 'private' || value === 'selected' ? value : fallback;
}

/** 把「小明, 小红 小兰」这类输入拆成去重后的昵称列表 */
export function parseAllowList(input: string): string[] {
  const parts = (input || '').split(/[,，、;；\n\r\t ]+/);
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of parts) {
    const name = truncateName(part.trim());
    const key = normalizeName(name);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(name);
    if (result.length >= MAX_ALLOW) break;
  }
  return result;
}

export function addAllowedName(list: string[], name: string): string[] {
  return parseAllowList([...list, name].join(','));
}

export function removeAllowedName(list: string[], name: string): string[] {
  const key = normalizeName(name);
  return list.filter(item => normalizeName(item) !== key);
}

/** 补齐缺省字段，避免读取到旧数据或脏数据时崩溃 */
export function normalizeRule(rule: Partial<VisibilityRule> | undefined, author = ''): VisibilityRule {
  return {
    visibility: sanitizeVisibility(rule?.visibility),
    allow: parseAllowList((rule?.allow ?? []).join(',')),
    author: truncateName((rule?.author ?? author).trim()),
  };
}

/** 核心判定：公开=所有人；仅自己=作者本人；指定=授权名单里的人 */
export function canView(item: ViewableItem | undefined, viewer: string): boolean {
  if (!item) return true;
  const visibility = sanitizeVisibility(item.visibility);
  if (visibility === 'public') return true;
  if (visibility === 'private') return samePerson(item.author ?? '', viewer);
  return (item.allow ?? []).some(name => samePerson(name, viewer));
}

export function isOwner(item: ViewableItem | undefined, viewer: string): boolean {
  return samePerson(item?.author ?? '', viewer);
}

export function lockHint(item: ViewableItem | undefined): string {
  return sanitizeVisibility(item?.visibility) === 'selected' ? '仅对指定的人可见' : '仅自己可见';
}

export function visibilityLabel(item: ViewableItem | undefined): string {
  const value = sanitizeVisibility(item?.visibility);
  return VISIBILITY_OPTIONS.find(option => option.value === value)!.label;
}

export function displayIdentity(name: string): string {
  return (name || '').trim() || DISPLAY_VISITOR;
}

/** 授权链接：对方打开后即切换到该昵称的视角（仅消费一次，见 App） */
export function buildAccessUrl(href: string, viewer: string): string {
  const url = new URL(href);
  url.searchParams.set('access', truncateName((viewer || '').trim()));
  url.hash = '';
  return url.toString();
}

export function readAccessName(search: string): string | null {
  const params = new URLSearchParams(search);
  const raw = params.get('access');
  const name = raw ? truncateName(raw.trim()) : '';
  return name || null;
}
