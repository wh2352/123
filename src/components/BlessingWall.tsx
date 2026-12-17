import { useEffect, useRef, useState } from 'react';
import { Blessing } from '../utils/blessings';
import { ModalShell, FONT_SANS, FONT_SERIF, GOLD, BUTTON_GRADIENT } from '../ui';

interface BlessingWallProps {
  onClose: () => void;
  blessings: Blessing[];
  name: string;
  setName: (value: string) => void;
  online: number;
  send: (text: string) => Blessing | null;
  shareLink: (blessing: Blessing) => string;
}

const timeText = (ts: number) => {
  const date = new Date(ts);
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
};

export default function BlessingWall({ onClose, blessings, name, setName, online, send, shareLink }: BlessingWallProps) {
  const [text, setText] = useState('');
  const [tip, setTip] = useState('');
  const tipTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (tipTimer.current) clearTimeout(tipTimer.current);
  }, []);

  const flashTip = (message: string) => {
    setTip(message);
    if (tipTimer.current) clearTimeout(tipTimer.current);
    tipTimer.current = setTimeout(() => setTip(''), 3000);
  };

  const copy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      flashTip('链接已复制，发给朋友即可收到这份祝福');
    } catch {
      window.prompt('复制这条祝福链接发给朋友：', url);
    }
  };

  const submit = () => {
    if (!text.trim()) return;
    const blessing = send(text);
    setText('');
    flashTip(blessing ? '祝福已送出，等朋友收下吧 🐑' : '祝福送出失败，请重试');
  };

  const inputStyle = { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,215,0,0.2)' };

  return (
    <ModalShell
      title="🤝 互相祝福"
      subtitle={`丁未羊年 · ${online} 位朋友在线`}
      onClose={onClose}
      scroll
    >
      {/* 祝福列表 */}
      <div className="max-h-60 overflow-y-auto space-y-2 mb-4 pr-1">
        {blessings.length === 0 && (
          <p className="text-center text-sm py-8" style={{ color: 'rgba(255,215,0,0.35)', fontFamily: FONT_SERIF }}>
            还没有祝福，写下第一条送给朋友吧 🐑
          </p>
        )}
        {[...blessings].reverse().map(blessing => (
          <div
            key={blessing.id}
            className="rounded-xl px-3 py-2.5"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,215,0,0.12)' }}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm" style={{ color: GOLD, fontFamily: FONT_SANS }}>
                {blessing.from}
              </span>
              <div className="flex items-center gap-3">
                <span className="text-xs" style={{ color: 'rgba(255,215,0,0.25)' }}>{timeText(blessing.ts)}</span>
                <button
                  onClick={() => copy(shareLink(blessing))}
                  className="text-xs hover:opacity-100"
                  style={{ color: 'rgba(255,215,0,0.45)' }}
                >
                  分享
                </button>
              </div>
            </div>
            <p className="text-sm" style={{ color: 'rgba(255,232,205,0.85)', fontFamily: FONT_SERIF, lineHeight: 1.7 }}>
              「{blessing.text}」
            </p>
          </div>
        ))}
      </div>

      <label className="text-amber-200/70 text-xs mb-1.5 block">你的昵称</label>
      <input
        value={name}
        onChange={e => setName(e.target.value)}
        maxLength={12}
        placeholder="留个名字，让朋友知道是谁"
        className="w-full px-3 py-2 mb-3 rounded-lg text-sm text-amber-100 placeholder-amber-100/25 outline-none"
        style={inputStyle}
      />

      <label className="text-amber-200/70 text-xs mb-1.5 block">送出的祝福</label>
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        maxLength={60}
        placeholder="写下给朋友们的羊年祝福..."
        className="w-full h-20 px-3 py-2 mb-1 rounded-lg text-sm text-amber-100 placeholder-amber-100/25 outline-none resize-none"
        style={inputStyle}
      />
      <div className="flex justify-between items-center mb-3">
        <span className="text-[11px]" style={{ color: 'rgba(255,215,0,0.25)' }}>{text.length}/60</span>
        <span className="text-[11px]" style={{ color: 'rgba(255,215,0,0.25)' }}>同一浏览器多开标签页可实时互见</span>
      </div>

      <button
        onClick={submit}
        disabled={!text.trim()}
        className="w-full py-2.5 rounded-lg font-bold text-white transition-all hover:brightness-110 disabled:opacity-40"
        style={{ background: BUTTON_GRADIENT, fontFamily: FONT_SANS }}
      >
        🐑 送出祝福
      </button>

      <p className="text-[11px] text-center mt-3" style={{ color: 'rgba(255,215,0,0.3)', fontFamily: FONT_SERIF }}>
        点任意一条祝福右侧「分享」，把链接发给朋友即可跨设备互送祝福
      </p>

      {tip && (
        <p className="text-center text-xs mt-2" style={{ color: 'rgba(255,215,0,0.65)', fontFamily: FONT_SERIF }}>
          {tip}
        </p>
      )}

      <p className="text-[10px] text-center mt-2" style={{ color: 'rgba(255,215,0,0.25)', fontFamily: FONT_SERIF }}>
        公开静态页：祝福只保存在本机浏览器，不会上传服务器
      </p>
    </ModalShell>
  );
}
