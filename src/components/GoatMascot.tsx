import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { drawGoatEmblem } from '../utils/goat';

interface GoatMascotProps {
  size?: number;
  className?: string;
  floating?: boolean;
}

/** 2027 丁未羊年吉祥物：直接复用 Canvas 羊头徽记，保证与贺卡/烟花的形象一致 */
export default function GoatMascot({ size = 120, className = '', floating = true }: GoatMascotProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const scale = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = size * scale;
    canvas.height = size * scale;
    const ctx = canvas.getContext('2d');
    if (ctx) drawGoatEmblem(ctx, (size * scale) / 2, (size * scale) / 2, size * scale * 0.88);
  }, [size]);

  return (
    <motion.canvas
      ref={ref}
      className={className}
      role="img"
      aria-label="丁未羊年吉祥物"
      style={{ width: size, height: size }}
      animate={floating ? { y: [0, -8, 0], rotate: [-2, 2, -2] } : undefined}
      transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
    />
  );
}
