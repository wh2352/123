import { CSSProperties, ReactNode } from 'react';
import { motion } from 'framer-motion';

// 全局共享的视觉 token，减少各页面的重复内联样式
export const FONT_SANS = '"SimHei", "Microsoft YaHei", "Noto Sans SC", sans-serif';
export const FONT_SERIF = '"SimSun", "STSong", serif';
export const GOLD = '#FFD700';
export const RED = '#E8363B';
export const CARD_BG = 'linear-gradient(135deg, #1a0a0a, #200d15, #150a12)';
export const GOLD_TEXT = { color: GOLD, fontFamily: FONT_SANS };
export const GOLD_BORDER = '1px solid rgba(255, 215, 0, 0.25)';
export const GOLD_SUB = { color: 'rgba(255, 215, 0, 0.4)', fontFamily: FONT_SERIF };
export const BUTTON_GRADIENT = 'linear-gradient(135deg, #E8363B, #B8860B)';

export const GRADIENT_TITLE: CSSProperties = {
  background: 'linear-gradient(135deg, #FFD700, #E8363B, #FFD700)',
  backgroundClip: 'text',
  WebkitBackgroundClip: 'text',
  color: 'transparent',
  fontFamily: FONT_SANS,
  filter: 'drop-shadow(0 0 20px rgba(255, 215, 0, 0.3))',
};

export const GLASS: CSSProperties = {
  background: 'rgba(10, 5, 15, 0.6)',
  border: '1px solid rgba(255, 215, 0, 0.15)',
  backdropFilter: 'blur(10px)',
};

interface ModalShellProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  size?: 'md' | 'lg';
  scroll?: boolean;
  backdrop?: number;
}

/** 统一的弹层骨架：遮罩 + 卡片 + 关闭按钮 + 标题 */
export function ModalShell({ title, subtitle, onClose, children, size = 'md', scroll, backdrop = 0.85 }: ModalShellProps) {
  return (
    <motion.div
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ backgroundColor: `rgba(0,0,0,${backdrop})` }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className={`relative w-full ${size === 'lg' ? 'max-w-lg' : 'max-w-md'} rounded-2xl p-6 ${
          scroll ? 'overflow-y-auto max-h-[90vh]' : ''
        }`}
        style={{ background: CARD_BG, border: GOLD_BORDER }}
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.85, opacity: 0 }}
      >
        <button
          onClick={onClose}
          aria-label="关闭"
          className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center text-amber-400/60 hover:text-amber-400 transition-colors"
          style={{ background: 'rgba(255,255,255,0.05)' }}
        >
          ✕
        </button>
        <div className="text-center mb-5">
          <h2 className="text-2xl font-bold" style={GOLD_TEXT}>
            {title}
          </h2>
          {subtitle && <p className="text-xs mt-1" style={GOLD_SUB}>{subtitle}</p>}
        </div>
        {children}
      </motion.div>
    </motion.div>
  );
}
