import { useState } from 'react';
import {
  FONT_SANS,
  FONT_SERIF,
  GOLD,
} from '../ui';
import {
  DISPLAY_VISITOR,
  VISIBILITY_OPTIONS,
  VisibilityRule,
  addAllowedName,
  buildAccessUrl,
  displayIdentity,
  lockHint,
  removeAllowedName,
} from '../utils/visibility';

interface VisibilityPanelProps {
  rule: VisibilityRule;
  identity: string;
  canEdit: boolean;
  onChange: (next: Partial<VisibilityRule>) => void;
  onIdentityChange: (name: string) => void;
}

const subtle = { color: 'rgba(255, 215, 0, 0.4)', fontFamily: FONT_SERIF };

/** 可见范围 + 授权名单 + 当前身份，悄悄话与许愿共用 */
export default function VisibilityPanel({ rule, identity, canEdit, onChange, onIdentityChange }: VisibilityPanelProps) {
  const [nameInput, setNameInput] = useState('');
  const [editingIdentity, setEditingIdentity] = useState(false);
  const [identityDraft, setIdentityDraft] = useState(identity);
  const [tip, setTip] = useState('');

  const flash = (message: string) => {
    setTip(message);
    window.setTimeout(() => setTip(current => (current === message ? '' : current)), 3000);
  };

  const addName = () => {
    const next = addAllowedName(rule.allow, nameInput);
    if (next.length === rule.allow.length) {
      flash(nameInput.trim() ? '这个昵称已经在名单里了' : '先输入对方的昵称');
      return;
    }
    onChange({ visibility: 'selected', allow: next });
    setNameInput('');
    flash('已加入授权名单，复制链接发给对方吧');
  };

  const copyLink = async (name: string) => {
    const url = buildAccessUrl(window.location.href, name);
    try {
      await navigator.clipboard.writeText(url);
      flash(`已复制「${name}」的授权链接`);
    } catch {
      window.prompt(`复制这条授权链接发给「${name}」：`, url);
    }
  };

  return (
    <div
      className="rounded-xl p-3 space-y-3"
      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,215,0,0.14)' }}
    >
      {/* 当前身份 */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px]" style={subtle}>当前身份</span>
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs truncate" style={{ color: GOLD, fontFamily: FONT_SANS, maxWidth: '120px' }}>
            {displayIdentity(identity)}
          </span>
          <button
            onClick={() => {
              setIdentityDraft(identity);
              setEditingIdentity(!editingIdentity);
            }}
            className="text-[11px] px-2 py-0.5 rounded-full"
            style={{ color: 'rgba(255,215,0,0.6)', border: '1px solid rgba(255,215,0,0.2)' }}
          >
            {editingIdentity ? '收起' : '切换'}
          </button>
        </div>
      </div>

      {editingIdentity && (
        <div className="flex gap-2">
          <input
            value={identityDraft}
            onChange={e => setIdentityDraft(e.target.value)}
            maxLength={12}
            placeholder="输入昵称，模拟朋友视角"
            className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg text-xs text-amber-100 placeholder-amber-100/20 outline-none"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,215,0,0.18)' }}
          />
          <button
            onClick={() => {
              onIdentityChange(identityDraft.trim());
              setEditingIdentity(false);
              flash(identityDraft.trim() ? `已切换为「${identityDraft.trim()}」` : '已切回本机访客视角');
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-bold text-white"
            style={{ background: 'linear-gradient(135deg, #E8363B, #B8860B)', fontFamily: FONT_SANS }}
          >
            确定
          </button>
        </div>
      )}

      {canEdit ? (
        <>
          <div className="grid grid-cols-3 gap-1.5">
            {VISIBILITY_OPTIONS.map(option => {
              const active = rule.visibility === option.value;
              return (
                <button
                  key={option.value}
                  onClick={() => onChange({ visibility: option.value })}
                  className="py-1.5 rounded-lg text-[11px] transition-all"
                  style={{
                    background: active
                      ? 'linear-gradient(135deg, rgba(232,54,59,0.35), rgba(184,134,11,0.3))'
                      : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${active ? 'rgba(255,215,0,0.5)' : 'rgba(255,215,0,0.12)'}`,
                    color: active ? GOLD : 'rgba(255,215,0,0.55)',
                    fontFamily: FONT_SANS,
                  }}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <p className="text-[11px]" style={subtle}>
            {VISIBILITY_OPTIONS.find(option => option.value === rule.visibility)?.hint}
          </p>

          {rule.visibility === 'selected' && (
            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  value={nameInput}
                  onChange={e => setNameInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') addName();
                  }}
                  maxLength={24}
                  placeholder="输入对方昵称，回车添加"
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg text-xs text-amber-100 placeholder-amber-100/20 outline-none"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,215,0,0.18)' }}
                />
                <button
                  onClick={addName}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold text-white"
                  style={{ background: 'linear-gradient(135deg, #E8363B, #B8860B)', fontFamily: FONT_SANS }}
                >
                  添加
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {rule.allow.length === 0 && (
                  <span className="text-[11px]" style={{ color: 'rgba(255,215,0,0.3)' }}>
                    还没有授权任何人，当前只有你自己能看到
                  </span>
                )}
                {rule.allow.map(name => (
                  <span
                    key={name}
                    className="inline-flex items-center gap-1 pl-2 pr-1 py-0.5 rounded-full text-[11px]"
                    style={{ background: 'rgba(255,215,0,0.08)', border: '1px solid rgba(255,215,0,0.2)', color: 'rgba(255,232,205,0.85)' }}
                  >
                    {name}
                    <button onClick={() => copyLink(name)} title="复制授权链接" className="px-1">
                      🔗
                    </button>
                    <button
                      onClick={() => onChange({ allow: removeAllowedName(rule.allow, name) })}
                      title="移除"
                      className="px-1"
                      style={{ color: 'rgba(255,120,120,0.7)' }}
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>

              <p className="text-[10px] leading-relaxed" style={{ color: 'rgba(255,215,0,0.3)', fontFamily: FONT_SERIF }}>
                点 🔗 复制授权链接，发给对应的人；对方打开后即以该昵称的视角查看。
              </p>
            </div>
          )}

          <p className="text-[10px] leading-relaxed" style={{ color: 'rgba(255,215,0,0.25)', fontFamily: FONT_SERIF }}>
            公开静态页：可见范围只保存在本机浏览器，是界面层控制，不会加密或上传内容。
          </p>
        </>
      ) : (
        <p className="text-[11px] leading-relaxed" style={{ color: 'rgba(255,180,180,0.6)', fontFamily: FONT_SERIF }}>
          🔒 {lockHint(rule)}，由「{displayIdentity(rule.author) === DISPLAY_VISITOR ? '作者' : rule.author}」管理
        </p>
      )}

      {tip && (
        <p className="text-[11px]" style={{ color: 'rgba(255,215,0,0.7)', fontFamily: FONT_SERIF }}>
          {tip}
        </p>
      )}
    </div>
  );
}
