import { useRef, useEffect, useCallback, useState } from 'react';
import { Firework, createFirework, updateFirework } from '../utils/fireworks';
import { createRenderer } from '../renderer';
import {
  initAudio,
  playExplosionSound,
  playLaunchSound,
  playFirecrackerSound,
  startBackgroundMusic,
} from '../utils/audio';

interface FireworksCanvasProps {
  onExplosion?: () => void;
  canvasRef?: React.RefObject<HTMLCanvasElement | null>;
}

export default function FireworksCanvas({ onExplosion, canvasRef: externalRef }: FireworksCanvasProps) {
  const internalRef = useRef<HTMLCanvasElement>(null);
  const ref = externalRef || internalRef;
  const fireworksRef = useRef<Firework[]>([]);
  const [hasInteracted, setHasInteracted] = useState(false);
  const textFireCount = useRef(0);
  const [stats, setStats] = useState<{ kind: string; fps: number; ms: number } | null>(null);

  const launchFirework = useCallback(
    (clientX: number) => {
      const canvas = ref.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * canvas.width;

      // 羊年彩蛋：每第 4 朵必定是羊头烟花；每第 2 朵是文字祝福（更多祝福给晓玟）
      textFireCount.current++;
      const n = textFireCount.current;
      const isGoat = n % 4 === 0;
      const isText = !isGoat && n % 2 === 0;

      fireworksRef.current.push(createFirework(x, canvas.height, isGoat ? 'goat' : isText ? 'text' : undefined));
      playLaunchSound();

      // 偶尔追加一朵随机烟花
      if (Math.random() > 0.5) {
        const extra = createFirework(x + (Math.random() - 0.5) * 200, canvas.height);
        setTimeout(() => {
          fireworksRef.current.push(extra);
          playLaunchSound();
        }, 200 + Math.random() * 300);
      }
    },
    [ref]
  );

  const handleClick = useCallback(
    (e: MouseEvent | TouchEvent) => {
      if (!hasInteracted) {
        setHasInteracted(true);
        initAudio();
        startBackgroundMusic();
        setTimeout(playFirecrackerSound, 200);
      }
      if ('touches' in e) {
        e.preventDefault();
        for (const touch of Array.from(e.touches)) launchFirework(touch.clientX);
      } else {
        launchFirework(e.clientX);
      }
    },
    [hasInteracted, launchFirework]
  );

  // 动画主循环：优先 WebGL 渲染，失败自动回退 Canvas2D
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    const renderer = createRenderer(canvas);
    canvas.dataset.renderer = renderer.kind;

    const showStats = new URLSearchParams(window.location.search).has('fps');
    let frames = 0;
    let drawCost = 0;
    let windowStart = performance.now();

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    let frame = 0;
    const loop = () => {
      const list = fireworksRef.current;
      let flying = 0;
      for (const fw of list) if (!fw.exploded) flying++;

      let write = 0;
      for (const fw of list) if (updateFirework(fw, canvas.width)) list[write++] = fw;
      list.length = write;

      let stillFlying = 0;
      for (const fw of list) if (!fw.exploded) stillFlying++;
      if (stillFlying < flying) {
        playExplosionSound();
        onExplosion?.();
        if (Math.random() > 0.6) setTimeout(playFirecrackerSound, 100);
      }

      const t0 = performance.now();
      renderer.render(list, canvas.width, canvas.height);

      if (showStats) {
        drawCost += performance.now() - t0;
        frames++;
        const elapsed = performance.now() - windowStart;
        if (elapsed > 500) {
          setStats({ kind: renderer.kind, fps: (frames * 1000) / elapsed, ms: drawCost / frames });
          frames = 0;
          drawCost = 0;
          windowStart = performance.now();
        }
      }

      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [ref, onExplosion]);

  // 事件监听
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    canvas.addEventListener('click', handleClick);
    canvas.addEventListener('touchstart', handleClick, { passive: false });
    return () => {
      canvas.removeEventListener('click', handleClick);
      canvas.removeEventListener('touchstart', handleClick);
    };
  }, [ref, handleClick]);

  // 氛围烟花
  useEffect(() => {
    if (!hasInteracted) return;
    const timer = setInterval(() => {
      const canvas = ref.current;
      if (canvas && Math.random() > 0.5) {
        fireworksRef.current.push(createFirework(Math.random() * canvas.width, canvas.height));
      }
    }, 3000);
    return () => clearInterval(timer);
  }, [ref, hasInteracted]);

  return (
    <>
      <canvas
        ref={ref}
        className="fixed inset-0 w-full h-full z-10 cursor-crosshair"
        style={{ touchAction: 'none' }}
      />
      {stats && (
        <div
          className="fixed top-16 right-3 z-30 px-2 py-1 rounded pointer-events-none"
          style={{ background: 'rgba(0,0,0,0.55)', color: 'rgba(255,215,0,0.75)', fontFamily: 'monospace', fontSize: '11px' }}
        >
          {stats.kind === 'webgl' ? 'WebGL' : 'Canvas2D'} · {stats.fps.toFixed(0)} fps · {stats.ms.toFixed(2)} ms
        </div>
      )}
    </>
  );
}
