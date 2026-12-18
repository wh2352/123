import { useVisitStats } from '../hooks/useVisitStats';
import { FONT_SANS, FONT_SERIF } from '../ui';

/** 左下角常驻的访问量小字，同时提供不蒜子脚本所需的隐藏占位节点。 */
export default function VisitCounter() {
  const { sitePv, siteUv, pagePv } = useVisitStats();

  return (
    <div className="absolute bottom-1.5 left-3 pointer-events-none select-none">
      <div style={{ display: 'none' }} aria-hidden="true">
        <span id="busuanzi_container_site_pv">
          本站总访问量<span id="busuanzi_value_site_pv" />
        </span>
        <span id="busuanzi_container_site_uv">
          本站访客数<span id="busuanzi_value_site_uv" />
        </span>
        <span id="busuanzi_container_page_pv">
          本页阅读量<span id="busuanzi_value_page_pv" />
        </span>
      </div>
      {sitePv && (
        <p
          className="text-[10px] leading-none"
          style={{ color: 'rgba(255, 215, 0, 0.28)', fontFamily: FONT_SERIF }}
        >
          本站访问 {sitePv} 次 · 访客 {siteUv || sitePv} 人
          {pagePv && ` · 本页 ${pagePv} 次`}
        </p>
      )}
    </div>
  );
}

/** 菜单里的访问量明细；占位节点由 VisitCounter 提供，这里只负责展示。 */
export function VisitStatsBlock() {
  const { sitePv, siteUv, pagePv } = useVisitStats();

  const rows = [
    { label: '总访问', value: sitePv },
    { label: '访客', value: siteUv },
    { label: '本页访问', value: pagePv },
  ].filter(row => row.value);

  if (rows.length === 0) return null;

  return (
    <div className="flex items-center justify-center gap-3">
      {rows.map(row => (
        <span
          key={row.label}
          className="text-[10px]"
          style={{ color: 'rgba(255, 215, 0, 0.42)', fontFamily: FONT_SANS }}
        >
          {row.label} {row.value}
        </span>
      ))}
    </div>
  );
}
