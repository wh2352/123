import { useEffect, useState } from 'react';

const BUSUANZI_SRC = 'https://busuanzi.ibruce.info/busuanzi/2.3/busuanzi.pure.mini.js';
const LOADED_FLAG = 'data-busuanzi-loaded';

export interface VisitStats {
  sitePv: string;
  siteUv: string;
  pagePv: string;
}

const EMPTY: VisitStats = { sitePv: '', siteUv: '', pagePv: '' };

/**
 * 不蒜子统计：按域名累计，无需注册或站点 ID。
 * 脚本只往隐藏占位节点写值，这里轮询同步出来；脚本加载失败时保持空值。
 */
export function useVisitStats(): VisitStats {
  const [stats, setStats] = useState<VisitStats>(EMPTY);

  useEffect(() => {
    if (!document.querySelector(`script[${LOADED_FLAG}]`)) {
      const script = document.createElement('script');
      script.src = BUSUANZI_SRC;
      script.async = true;
      script.setAttribute(LOADED_FLAG, '');
      document.head.appendChild(script);
    }

    const read = (id: string) => document.getElementById(id)?.textContent?.trim() ?? '';

    const timer = window.setInterval(() => {
      const next: VisitStats = {
        sitePv: read('busuanzi_value_site_pv'),
        siteUv: read('busuanzi_value_site_uv'),
        pagePv: read('busuanzi_value_page_pv'),
      };
      setStats(prev =>
        prev.sitePv === next.sitePv && prev.siteUv === next.siteUv && prev.pagePv === next.pagePv
          ? prev
          : next
      );
    }, 600);

    return () => window.clearInterval(timer);
  }, []);

  return stats;
}
