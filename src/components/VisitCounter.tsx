import { useEffect, useState } from 'react';
import { FONT_SERIF } from '../ui';

const BUSUANZI_SRC = 'https://busuanzi.ibruce.info/busuanzi/2.3/busuanzi.pure.mini.js';

/**
 * 不蒜子访问统计：按域名累计，无需注册或站点 ID。
 * 脚本只填充隐藏占位节点，这里轮询把数值同步到可见文本；加载失败时不显示任何内容。
 */
export default function VisitCounter() {
  const [sitePv, setSitePv] = useState('');
  const [siteUv, setSiteUv] = useState('');

  useEffect(() => {
    if (!document.querySelector(`script[src="${BUSUANZI_SRC}"]`)) {
      const script = document.createElement('script');
      script.src = BUSUANZI_SRC;
      script.async = true;
      document.head.appendChild(script);
    }

    const timer = window.setInterval(() => {
      const pv = document.getElementById('busuanzi_value_site_pv')?.textContent?.trim();
      const uv = document.getElementById('busuanzi_value_site_uv')?.textContent?.trim();
      if (pv) setSitePv(pv);
      if (uv) setSiteUv(uv);
    }, 600);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="absolute bottom-1.5 left-3 pointer-events-none select-none">
      <div style={{ display: 'none' }} aria-hidden="true">
        <span id="busuanzi_container_site_pv">
          本站总访问量<span id="busuanzi_value_site_pv" />
        </span>
        <span id="busuanzi_container_site_uv">
          本站访客数<span id="busuanzi_value_site_uv" />
        </span>
      </div>
      {sitePv && (
        <p
          className="text-[10px] leading-none"
          style={{ color: 'rgba(255, 215, 0, 0.28)', fontFamily: FONT_SERIF }}
        >
          本站访问 {sitePv} 次 · 访客 {siteUv || sitePv} 人
        </p>
      )}
    </div>
  );
}
