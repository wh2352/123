import { useRef, useCallback, useState } from 'react';
import { GUOCHAO_COLORS } from '../utils/fireworks';
import { drawGoatEmblem } from '../utils/goat';
import { ModalShell, FONT_SANS, FONT_SERIF, GOLD } from '../ui';

const BLESSING_OPTIONS = ['羊年大吉', '三阳开泰', '喜气洋洋', '羊羊得意', '新年快乐', '心想事成', '万事如意', '大吉大利'];

export default function CardGenerator({ onClose }: { onClose: () => void }) {
  const cardRef = useRef<HTMLCanvasElement>(null);
  const [blessing, setBlessing] = useState('羊年大吉');
  const [senderName, setSenderName] = useState('');
  const [recipientName, setRecipientName] = useState('李晓玟');
  const [generated, setGenerated] = useState(false);

  const generateCard = useCallback(() => {
    const canvas = cardRef.current;
    if (!canvas) return;

    const w = 800;
    const h = 1200;
    const margin = 30;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;

    // 背景
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#1a0a0a');
    bg.addColorStop(0.5, '#200d15');
    bg.addColorStop(1, '#0d0510');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // 丝绸纹理
    for (let i = 0; i < w + h; i += 8) {
      ctx.strokeStyle = 'rgba(232, 54, 59, 0.06)';
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(0, i);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 215, 0, 0.04)';
      ctx.beginPath();
      ctx.moveTo(w - i, 0);
      ctx.lineTo(w, i);
      ctx.stroke();
    }

    // 金边与四角
    ctx.strokeStyle = '#B8860B';
    ctx.lineWidth = 4;
    ctx.strokeRect(margin, margin, w - margin * 2, h - margin * 2);
    ctx.strokeStyle = 'rgba(255, 215, 0, 0.3)';
    ctx.lineWidth = 1;
    ctx.strokeRect(margin + 10, margin + 10, w - (margin + 10) * 2, h - (margin + 10) * 2);

    const corner = 40;
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const x = sx > 0 ? margin : w - margin;
      const y = sy > 0 ? margin : h - margin;
      ctx.beginPath();
      ctx.moveTo(x, y + sy * corner);
      ctx.lineTo(x, y);
      ctx.lineTo(x + sx * corner, y);
      ctx.stroke();
    }

    // 顶部烟花装饰
    for (let k = 0; k < 20; k++) {
      const fx = 80 + Math.random() * (w - 160);
      const fy = 100 + Math.random() * 300;
      const color = GUOCHAO_COLORS[(Math.random() * 6) | 0];
      const rays = 8 + ((Math.random() * 8) | 0);
      const radius = 20 + Math.random() * 40;
      for (let i = 0; i < rays; i++) {
        const angle = (i / rays) * Math.PI * 2;
        const len = radius * (0.5 + Math.random() * 0.5);
        const ex = fx + Math.cos(angle) * len;
        const ey = fy + Math.sin(angle) * len;
        ctx.strokeStyle = `${color}80`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(ex, ey, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      const glow = ctx.createRadialGradient(fx, fy, 0, fx, fy, 15);
      glow.addColorStop(0, `${color}60`);
      glow.addColorStop(1, `${color}00`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(fx, fy, 15, 0, Math.PI * 2);
      ctx.fill();
    }

    // 羊年徽记与印章
    drawGoatEmblem(ctx, w / 2, h * 0.3, 250);
    ctx.save();
    ctx.translate(w - 96, h * 0.3);
    ctx.rotate(-0.12);
    ctx.strokeStyle = 'rgba(232, 54, 59, 0.85)';
    ctx.lineWidth = 3;
    ctx.strokeRect(-32, -32, 64, 64);
    ctx.fillStyle = 'rgba(232, 54, 59, 0.9)';
    ctx.font = `bold 22px ${FONT_SERIF}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('丁未', 0, -10);
    ctx.fillText('羊年', 0, 16);
    ctx.restore();

    // 主祝福语
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `bold 90px ${FONT_SANS}`;
    ctx.shadowColor = GOLD;
    ctx.shadowBlur = 30;
    ctx.fillStyle = GOLD;
    ctx.fillText(blessing, w / 2, h / 2 - 40);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#E8363B';
    ctx.lineWidth = 1.5;
    ctx.strokeText(blessing, w / 2, h / 2 - 40);

    // 副文与小心思
    ctx.font = `36px ${FONT_SERIF}`;
    ctx.fillStyle = 'rgba(255, 215, 0, 0.7)';
    ctx.fillText('🧧 丁未羊年 · 三阳开泰 🧧', w / 2, h / 2 + 60);
    ctx.font = `18px ${FONT_SERIF}`;
    ctx.fillStyle = 'rgba(255, 180, 180, 0.35)';
    ctx.fillText('今晚的月色真美…', w / 2, h / 2 + 150);

    // 落款
    if (recipientName) {
      ctx.font = `32px ${FONT_SERIF}`;
      ctx.fillStyle = 'rgba(255, 215, 0, 0.5)';
      ctx.fillText(`— 给 ${recipientName}`, w / 2, h - 180);
    }
    if (senderName) {
      ctx.font = `28px ${FONT_SERIF}`;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.fillText(`${senderName} 敬贺`, w / 2, h - 130);
    }

    // 顶部年份与分隔线
    ctx.font = `28px ${FONT_SERIF}`;
    ctx.fillStyle = 'rgba(255, 215, 0, 0.5)';
    ctx.fillText('✦ 丁未羊年 · 新春贺卡 ✦', w / 2, 80);
    const lineGrad = ctx.createLinearGradient(w * 0.2, 0, w * 0.8, 0);
    lineGrad.addColorStop(0, 'rgba(255, 215, 0, 0)');
    lineGrad.addColorStop(0.5, 'rgba(255, 215, 0, 0.5)');
    lineGrad.addColorStop(1, 'rgba(255, 215, 0, 0)');
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(w * 0.2, h / 2 + 110);
    ctx.lineTo(w * 0.8, h / 2 + 110);
    ctx.stroke();

    setGenerated(true);
  }, [blessing, senderName, recipientName]);

  const downloadCard = useCallback(() => {
    const canvas = cardRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `丁未羊年贺卡-${blessing}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }, [blessing]);

  const inputStyle = {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,215,0,0.2)',
  };

  return (
    <ModalShell title="🐑 羊年贺卡定制" subtitle="2027 · 丁未羊年" onClose={onClose} size="lg" scroll backdrop={0.8}>
      <label className="text-amber-200/80 text-sm mb-2 block">收件人</label>
      <input
        type="text"
        value={recipientName}
        onChange={e => {
          setRecipientName(e.target.value);
          setGenerated(false);
        }}
        placeholder="对方的名字"
        className="w-full px-4 py-2 mb-4 rounded-lg text-amber-100 placeholder-amber-100/30 outline-none"
        style={inputStyle}
      />

      <label className="text-amber-200/80 text-sm mb-2 block">选择祝福语</label>
      <div className="flex flex-wrap gap-2 mb-4">
        {BLESSING_OPTIONS.map(b => (
          <button
            key={b}
            onClick={() => {
              setBlessing(b);
              setGenerated(false);
            }}
            className="px-3 py-1.5 rounded-full text-sm transition-all"
            style={{
              background: blessing === b ? 'linear-gradient(135deg, #E8363B, #B8860B)' : 'rgba(255,255,255,0.05)',
              color: blessing === b ? '#fff' : 'rgba(255,215,0,0.6)',
              border: `1px solid ${blessing === b ? GOLD : 'rgba(255,215,0,0.15)'}`,
            }}
          >
            {b}
          </button>
        ))}
      </div>

      <label className="text-amber-200/80 text-sm mb-2 block">你的署名</label>
      <input
        type="text"
        value={senderName}
        onChange={e => {
          setSenderName(e.target.value);
          setGenerated(false);
        }}
        placeholder="输入你的名字"
        className="w-full px-4 py-2 mb-6 rounded-lg text-amber-100 placeholder-amber-100/30 outline-none"
        style={inputStyle}
      />

      <div className="flex gap-3 mb-4">
        <button
          onClick={generateCard}
          className="flex-1 py-2.5 rounded-lg font-bold text-white transition-all hover:brightness-110"
          style={{ background: 'linear-gradient(135deg, #E8363B, #c41e22)', boxShadow: '0 4px 15px rgba(232, 54, 59, 0.3)' }}
        >
          🎨 生成贺卡
        </button>
        {generated && (
          <button
            onClick={downloadCard}
            className="flex-1 py-2.5 rounded-lg font-bold text-white transition-all hover:brightness-110"
            style={{ background: 'linear-gradient(135deg, #B8860B, #FFD700)', boxShadow: '0 4px 15px rgba(184, 134, 11, 0.3)' }}
          >
            📥 下载图片
          </button>
        )}
      </div>

      <div className="flex justify-center">
        <canvas
          ref={cardRef}
          className="rounded-lg max-w-full"
          style={{ maxHeight: '400px', display: generated ? 'block' : 'none', border: '1px solid rgba(255,215,0,0.2)' }}
        />
        {!generated && (
          <div
            className="w-full h-48 rounded-lg flex items-center justify-center text-amber-200/30 text-sm"
            style={{ background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,215,0,0.15)' }}
          >
            点击"生成贺卡"预览效果
          </div>
        )}
      </div>
    </ModalShell>
  );
}
