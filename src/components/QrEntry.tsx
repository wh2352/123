import { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { ModalShell, FONT_SANS, FONT_SERIF, GOLD } from '../ui';

/** 当前页面的可分享地址：去掉查询参数与 index.html，保证二维码指向页面入口 */
function pageUrl(): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.pathname = url.pathname.replace(/index\.html$/i, '');
  return url.toString();
}

export default function QrEntry({ onClose }: { onClose: () => void }) {
  const [url] = useState(pageUrl);
  const [tip, setTip] = useState('');
  const canvasRef = useRef<HTMLDivElement>(null);
  const isWeb = /^https?:/i.test(url);

  const flash = (message: string) => {
    setTip(message);
    window.setTimeout(() => setTip(current => (current === message ? '' : current)), 3000);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      flash('链接已复制，发给朋友即可打开');
    } catch {
      window.prompt('复制这个页面地址：', url);
    }
  };

  const download = () => {
    const canvas = canvasRef.current?.querySelector('canvas');
    if (!canvas) return;
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = '羊年烟花-二维码.png';
    link.click();
    flash('二维码已保存，可以打印或发到群里');
  };

  return (
    <ModalShell
      title="📱 扫码进入"
      subtitle="用微信、相机或浏览器扫一扫，即可打开这个羊年页面"
      onClose={onClose}
    >
      <div ref={canvasRef} className="mx-auto w-fit p-4 rounded-2xl bg-white">
        <QRCodeCanvas value={url} size={220} marginSize={2} level="M" />
      </div>

      <p
        className="text-center text-[11px] mt-3 break-all px-2"
        style={{ color: 'rgba(255, 215, 0, 0.45)', fontFamily: FONT_SANS }}
      >
        {url}
      </p>

      <div className="flex gap-2 mt-4">
        <button
          onClick={copy}
          className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:brightness-110"
          style={{ background: 'linear-gradient(135deg, #E8363B, #B8860B)', fontFamily: FONT_SANS }}
        >
          复制链接
        </button>
        <button
          onClick={download}
          className="flex-1 py-2.5 rounded-xl text-sm transition-colors"
          style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,215,0,0.25)',
            color: GOLD,
            fontFamily: FONT_SANS,
          }}
        >
          下载二维码
        </button>
      </div>

      <p
        className="text-[10px] leading-relaxed text-center mt-3"
        style={{ color: 'rgba(255, 215, 0, 0.3)', fontFamily: FONT_SERIF }}
      >
        {isWeb ? (
          <>
            这是公开静态页，拿到二维码的人都能打开；
            <br />
            页面内容仅保存在各自浏览器，不会上传服务器。
          </>
        ) : (
          <>
            当前是本地文件打开，二维码只能在本机使用；
            <br />
            部署到 GitHub Pages 后再生成分享二维码。
          </>
        )}
      </p>

      {tip && (
        <p className="text-center text-xs mt-2" style={{ color: 'rgba(255,215,0,0.7)', fontFamily: FONT_SERIF }}>
          {tip}
        </p>
      )}
    </ModalShell>
  );
}
