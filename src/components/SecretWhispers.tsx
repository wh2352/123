import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { LOVE_WHISPERS } from '../utils/fireworks';
import { ModalShell, FONT_SERIF, GOLD, BUTTON_GRADIENT } from '../ui';
import VisibilityPanel from './VisibilityPanel';
import { useVisibilityRules } from '../hooks/useVisibilityRules';
import { canView, isOwner, lockHint, visibilityLabel } from '../utils/visibility';

const RULES_KEY = 'goat2027:whisper-rules';

interface SecretWhispersProps {
  onClose: () => void;
  identity: string;
  onIdentityChange: (name: string) => void;
}

export default function SecretWhispers({ onClose, identity, onIdentityChange }: SecretWhispersProps) {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const { getRule, setRule } = useVisibilityRules(RULES_KEY, identity);

  const rule = getRule(String(idx));
  const visible = canView(rule, identity);
  const owner = isOwner(rule, identity);
  const showBack = visible && flipped;

  const next = useCallback(() => {
    setFlipped(false);
    setPanelOpen(false);
    setTimeout(() => setIdx(prev => (prev + 1) % LOVE_WHISPERS.length), 300);
  }, []);

  const whisper = LOVE_WHISPERS[idx];

  return (
    <ModalShell
      title="💌 羊年悄悄话"
      subtitle="翻开每一张羊年信笺，都是想对你说的话"
      onClose={onClose}
      scroll
    >
      <div
        className="relative mx-auto cursor-pointer"
        style={{ perspective: '1000px', width: '320px', height: '420px' }}
        onClick={() => visible && setFlipped(!flipped)}
      >
        <motion.div
          className="absolute inset-0 rounded-2xl"
          style={{
            transformStyle: 'preserve-3d',
            transition: 'transform 0.6s',
            transform: showBack ? 'rotateY(180deg)' : 'rotateY(0deg)',
          }}
        >
          {/* 正面：信封（不可见时显示锁定态） */}
          <div
            className="absolute inset-0 rounded-2xl flex flex-col items-center justify-center p-8"
            style={{
              backfaceVisibility: 'hidden',
              background: 'linear-gradient(135deg, #2a0a0e, #1a0508, #200a15)',
              border: '2px solid rgba(255, 215, 0, 0.2)',
              boxShadow: '0 20px 60px rgba(232, 54, 59, 0.2), inset 0 0 80px rgba(232, 54, 59, 0.05)',
            }}
          >
            {visible ? (
              <>
                <div
                  className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
                  style={{
                    background: 'linear-gradient(135deg, #E8363B, #c41e22)',
                    boxShadow: '0 4px 20px rgba(232, 54, 59, 0.4)',
                    border: '2px solid rgba(255, 215, 0, 0.3)',
                  }}
                >
                  <span className="text-3xl font-bold" style={{ color: GOLD, fontFamily: FONT_SERIF }}>
                    密
                  </span>
                </div>
                <p className="text-sm" style={{ color: 'rgba(255, 215, 0, 0.5)', fontFamily: FONT_SERIF }}>
                  点击翻开这封信
                </p>
              </>
            ) : (
              <div className="text-center px-2">
                <span className="text-4xl block mb-5">🔒</span>
                <p className="text-base mb-2" style={{ color: GOLD, fontFamily: FONT_SERIF }}>
                  {lockHint(rule)}
                </p>
                <p
                  className="text-xs"
                  style={{ color: 'rgba(255, 180, 180, 0.45)', fontFamily: FONT_SERIF, lineHeight: 1.9 }}
                >
                  这封信只对{rule.visibility === 'private' ? '作者本人' : '被授权的人'}开放
                  <br />
                  如需查看，请联系作者开通权限
                </p>
                {owner && (
                  <p className="text-[11px] mt-4" style={{ color: 'rgba(255, 215, 0, 0.4)', fontFamily: FONT_SERIF }}>
                    你是这封信的作者，可在下方调整可见范围
                  </p>
                )}
              </div>
            )}
            <p className="absolute bottom-6 text-xs" style={{ color: 'rgba(255, 215, 0, 0.3)' }}>
              {idx + 1} / {LOVE_WHISPERS.length}
            </p>
            {[
              'top-4 left-4 border-t border-l rounded-tl',
              'top-4 right-4 border-t border-r rounded-tr',
              'bottom-4 left-4 border-b border-l rounded-bl',
              'bottom-4 right-4 border-b border-r rounded-br',
            ].map(corner => (
              <div key={corner} className={`absolute w-8 h-8 border-amber-600/30 ${corner}`} />
            ))}
          </div>

          {/* 背面：心语 */}
          <div
            className="absolute inset-0 rounded-2xl flex flex-col items-center justify-center p-8"
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
              background: 'linear-gradient(135deg, #1a0508, #200a15, #150510)',
              border: '2px solid rgba(255, 215, 0, 0.25)',
              boxShadow: '0 20px 60px rgba(255, 215, 0, 0.1)',
            }}
          >
            <p
              className="text-xl text-center"
              style={{ color: GOLD, fontFamily: FONT_SERIF, lineHeight: 1.8, filter: 'drop-shadow(0 0 8px rgba(255,215,0,0.2))' }}
            >
              「{whisper.text}」
            </p>
            {whisper.sub && (
              <p className="text-sm text-center mt-3" style={{ color: 'rgba(255, 180, 180, 0.6)', fontFamily: FONT_SERIF }}>
                {whisper.sub}
              </p>
            )}
            <div
              className="mt-6 w-16 h-px"
              style={{ background: 'linear-gradient(90deg, transparent, rgba(255, 215, 0, 0.4), transparent)' }}
            />
            <p className="text-xs mt-3" style={{ color: 'rgba(255, 215, 0, 0.3)', fontFamily: FONT_SERIF }}>
              写给晓玟的第 {idx + 1} 封羊年信
            </p>
          </div>
        </motion.div>
      </div>

      {/* 可见范围 + 权限管理 */}
      <div className="flex items-center justify-between mt-4 px-1">
        <span className="text-[11px]" style={{ color: 'rgba(255, 215, 0, 0.42)', fontFamily: FONT_SERIF }}>
          可见范围：{visibilityLabel(rule)}
          {rule.visibility === 'selected' ? ` · ${rule.allow.length} 人` : ''}
        </span>
        <button
          onClick={() => setPanelOpen(open => !open)}
          className="text-[11px] px-2.5 py-1 rounded-full transition-colors"
          style={{
            color: panelOpen ? GOLD : 'rgba(255, 215, 0, 0.55)',
            border: '1px solid rgba(255, 215, 0, 0.2)',
            background: panelOpen ? 'rgba(255, 215, 0, 0.08)' : 'transparent',
          }}
        >
          🔒 权限
        </button>
      </div>

      {panelOpen && (
        <div className="mt-2">
          <VisibilityPanel
            rule={rule}
            identity={identity}
            canEdit={owner}
            onChange={next => setRule(String(idx), next)}
            onIdentityChange={onIdentityChange}
          />
        </div>
      )}

      <div className="flex justify-center mt-5">
        <button
          onClick={e => {
            e.stopPropagation();
            next();
          }}
          className="px-6 py-2.5 rounded-full text-sm font-bold transition-transform hover:scale-105 active:scale-95"
          style={{ background: BUTTON_GRADIENT, color: '#fff', border: '1px solid rgba(255, 215, 0, 0.3)', boxShadow: '0 4px 15px rgba(232, 54, 59, 0.3)' }}
        >
          💌 下一封信
        </button>
      </div>

      {/* 漂浮装饰 */}
      {['🐑', '✨', '❤️', '🐑', '✨', '❤️'].map((symbol, i) => (
        <motion.span
          key={i}
          className="absolute text-lg pointer-events-none"
          style={{ left: `${10 + i * 15}%`, top: `${20 + (i % 3) * 25}%` }}
          animate={{ y: [-10, 10, -10], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 3 + i * 0.5, repeat: Infinity, delay: i * 0.3 }}
        >
          {symbol}
        </motion.span>
      ))}
    </ModalShell>
  );
}
