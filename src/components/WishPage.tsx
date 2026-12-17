import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { ModalShell, FONT_SERIF, FONT_SANS, GOLD } from '../ui';
import VisibilityPanel from './VisibilityPanel';
import { useWishes } from '../hooks/useWishes';
import { VisibilityRule, canView, displayIdentity, isOwner, lockHint, visibilityLabel } from '../utils/visibility';

interface WishPageProps {
  onClose: () => void;
  identity: string;
  onIdentityChange: (name: string) => void;
}

const timeText = (ts: number) => {
  const date = new Date(ts);
  return `${date.getMonth() + 1}/${date.getDate()} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
};

export default function WishPage({ onClose, identity, onIdentityChange }: WishPageProps) {
  const [wish, setWish] = useState('');
  const [sent, setSent] = useState(false);
  const [stars, setStars] = useState<{ id: number; x: number; y: number }[]>([]);
  const [draftRule, setDraftRule] = useState<VisibilityRule>({ visibility: 'public', allow: [], author: identity });
  const [panelWishId, setPanelWishId] = useState<string | null>(null);
  const { wishes, add, setRule } = useWishes();

  const makeWish = useCallback(() => {
    if (!wish.trim()) return;
    const created = add({
      text: wish,
      author: identity,
      visibility: draftRule.visibility,
      allow: draftRule.allow,
    });
    if (!created) return;
    setSent(true);
    setStars(Array.from({ length: 12 }, (_, i) => ({ id: Date.now() + i, x: Math.random() * 100, y: Math.random() * 60 })));
    setWish('');
    setDraftRule({ visibility: 'public', allow: [], author: identity });
    window.setTimeout(() => setSent(false), 3200);
  }, [wish, identity, draftRule, add]);

  const sortedWishes = [...wishes].sort((a, b) => b.ts - a.ts);
  const visibleCount = wishes.filter(item => canView(item, identity)).length;

  return (
    <ModalShell title="🌙 羊年许愿" subtitle="对着丁未羊年的月亮许个愿，说不定会实现哦" onClose={onClose} scroll>
      {/* 星空背景 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-white"
            style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`, opacity: 0.3 }}
            animate={{ opacity: [0.1, 0.5, 0.1] }}
            transition={{ duration: 2 + Math.random() * 3, repeat: Infinity, delay: Math.random() * 2 }}
          />
        ))}
      </div>

      {/* 许愿成功后的流星 */}
      {stars.map(s => (
        <motion.div
          key={s.id}
          className="absolute w-0.5 h-8 pointer-events-none"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            background: 'linear-gradient(180deg, rgba(255,215,0,0.8), transparent)',
            transformOrigin: 'top',
            transform: 'rotate(30deg)',
          }}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: [0, 1, 0], y: [0, 200] }}
          transition={{ duration: 1 }}
        />
      ))}

      <div className="relative z-10">
        <div className="text-center mb-3">
          <motion.span
            className="text-5xl block mb-2"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
          >
            🌙
          </motion.span>
          <p className="text-xs" style={{ color: 'rgba(255, 215, 0, 0.35)', fontFamily: FONT_SERIF }}>
            丁未羊年 · 对着月亮说说心里话
          </p>
        </div>

        {sent && (
          <motion.div
            className="mb-3 px-3 py-2 rounded-xl text-center"
            style={{ background: 'rgba(107, 47, 160, 0.18)', border: '1px solid rgba(255, 215, 0, 0.2)' }}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <p className="text-xs" style={{ color: GOLD, fontFamily: FONT_SERIF }}>
              ✨ 愿望已挂上月亮，一定会实现的
            </p>
          </motion.div>
        )}

        <textarea
          value={wish}
          onChange={e => setWish(e.target.value)}
          maxLength={80}
          placeholder="写下你的羊年愿望..."
          className="w-full h-28 px-4 py-3 rounded-xl text-amber-100 placeholder-amber-100/20 outline-none resize-none mb-2"
          style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255, 215, 0, 0.15)',
            fontFamily: FONT_SERIF,
            fontSize: '15px',
            lineHeight: 1.8,
          }}
        />
        <p className="text-[11px] text-right mb-2" style={{ color: 'rgba(255,215,0,0.25)' }}>
          {wish.length}/80
        </p>

        <div className="mb-3">
          <VisibilityPanel
            rule={draftRule}
            identity={identity}
            canEdit
            onChange={next => setDraftRule(prev => ({ ...prev, ...next }))}
            onIdentityChange={onIdentityChange}
          />
        </div>

        <button
          onClick={makeWish}
          className="w-full py-3 rounded-xl font-bold transition-all hover:brightness-110"
          style={{
            background: wish.trim() ? 'linear-gradient(135deg, #6B2FA0, #9B59B6)' : 'rgba(255,255,255,0.05)',
            color: wish.trim() ? '#fff' : 'rgba(255,255,255,0.3)',
            fontFamily: FONT_SANS,
            boxShadow: wish.trim() ? '0 4px 20px rgba(107, 47, 160, 0.3)' : 'none',
          }}
        >
          🐑 许愿
        </button>

        {/* 愿望列表：按可见范围展示或锁定 */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-2 px-1">
            <p className="text-xs" style={{ color: GOLD, fontFamily: FONT_SANS }}>
              🌙 月亮上的愿望
            </p>
            <span className="text-[10px]" style={{ color: 'rgba(255,215,0,0.35)', fontFamily: FONT_SERIF }}>
              {visibleCount}/{wishes.length} 条可见
            </span>
          </div>

          <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
            {wishes.length === 0 && (
              <p className="text-center text-xs py-6" style={{ color: 'rgba(255,215,0,0.3)', fontFamily: FONT_SERIF }}>
                还没有愿望，写下第一条挂上月亮吧 ✨
              </p>
            )}

            {sortedWishes.map(item => {
              const visible = canView(item, identity);
              const owner = isOwner(item, identity);
              const open = panelWishId === item.id;
              return (
                <div
                  key={item.id}
                  className="rounded-xl px-3 py-2.5"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,215,0,0.12)' }}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs truncate" style={{ color: GOLD, fontFamily: FONT_SANS, maxWidth: '120px' }}>
                      {displayIdentity(item.author)}
                    </span>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="text-[10px]" style={{ color: 'rgba(255,215,0,0.25)' }}>{timeText(item.ts)}</span>
                      <span className="text-[10px]" style={{ color: 'rgba(255,215,0,0.35)', fontFamily: FONT_SERIF }}>
                        {visibilityLabel(item)}
                      </span>
                      {owner && (
                        <button
                          onClick={() => setPanelWishId(open ? null : item.id)}
                          className="text-[11px]"
                          style={{ color: open ? GOLD : 'rgba(255,215,0,0.45)' }}
                        >
                          权限
                        </button>
                      )}
                    </div>
                  </div>

                  {visible ? (
                    <p className="text-sm" style={{ color: 'rgba(255,232,205,0.85)', fontFamily: FONT_SERIF, lineHeight: 1.7 }}>
                      「{item.text}」
                    </p>
                  ) : (
                    <p className="text-xs" style={{ color: 'rgba(255,180,180,0.45)', fontFamily: FONT_SERIF }}>
                      🔒 {lockHint(item)}，需要作者开通权限
                    </p>
                  )}

                  {open && owner && (
                    <div className="mt-2">
                      <VisibilityPanel
                        rule={{ visibility: item.visibility, allow: item.allow, author: item.author }}
                        identity={identity}
                        canEdit
                        onChange={next => setRule(item.id, next)}
                        onIdentityChange={onIdentityChange}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <p className="text-[10px] text-center mt-3" style={{ color: 'rgba(255,215,0,0.25)', fontFamily: FONT_SERIF }}>
            公开静态页：愿望仅保存在本机浏览器，不会上传服务器
          </p>
        </div>
      </div>
    </ModalShell>
  );
}
