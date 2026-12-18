import { useState, useCallback, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import SilkBackground from './components/SilkBackground';
import FireworksCanvas from './components/FireworksCanvas';
import InkTransition from './components/InkTransition';
import CardGenerator from './components/CardGenerator';
import SecretWhispers from './components/SecretWhispers';
import WishPage from './components/WishPage';
import GoatMascot from './components/GoatMascot';
import BlessingWall from './components/BlessingWall';
import Countdown from './components/Countdown';
import QrEntry from './components/QrEntry';
import VisitCounter, { VisitStatsBlock } from './components/VisitCounter';
import { useBlessings } from './hooks/useBlessings';
import { toggleBackgroundMusic, stopBackgroundMusic } from './utils/audio';
import { readAccessName } from './utils/visibility';
import { FONT_SANS, FONT_SERIF, GLASS, GRADIENT_TITLE } from './ui';

type Page = 'fireworks' | 'whispers' | 'card' | 'wish' | 'blessings';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('fireworks');
  const [showInk, setShowInk] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [explosionCount, setExplosionCount] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [easterEggCount, setEasterEggCount] = useState(0);
  const [showEasterEgg, setShowEasterEgg] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [accessNotice, setAccessNotice] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const eggTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { blessings, name, setName, send, online, incoming, dismissIncoming, shareLink } = useBlessings();

  const handleExplosion = useCallback(() => {
    setExplosionCount(prev => {
      const next = prev + 1;
      if (next > 0 && next % 15 === 0) {
        setShowInk(true);
        if (inkTimerRef.current) clearTimeout(inkTimerRef.current);
        inkTimerRef.current = setTimeout(() => setShowInk(false), 4500);
      }
      return next;
    });
    if (!hasInteracted) {
      setHasInteracted(true);
      setMusicOn(true);
    }
  }, [hasInteracted]);

  const handleToggleMusic = useCallback(() => {
    const playing = toggleBackgroundMusic();
    setMusicOn(playing);
  }, []);

  // Easter egg: tap the title 5 times
  const handleEasterEgg = useCallback(() => {
    setEasterEggCount(prev => {
      const next = prev + 1;
      if (next >= 5) {
        setShowEasterEgg(true);
        if (eggTimerRef.current) clearTimeout(eggTimerRef.current);
        eggTimerRef.current = setTimeout(() => setShowEasterEgg(false), 6000);
        return 0;
      }
      return next;
    });
  }, []);

  useEffect(() => {
    return () => {
      stopBackgroundMusic();
      if (inkTimerRef.current) clearTimeout(inkTimerRef.current);
      if (eggTimerRef.current) clearTimeout(eggTimerRef.current);
    };
  }, []);

  // 授权链接：?access=昵称，落地即切换视角（链接只消费一次）
  useEffect(() => {
    const viewer = readAccessName(window.location.search);
    if (!viewer) return;
    setName(viewer);
    setAccessNotice(viewer);
    const url = new URL(window.location.href);
    url.searchParams.delete('access');
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    const timer = setTimeout(() => setAccessNotice(''), 8000);
    return () => clearTimeout(timer);
  }, [setName]);

  const menuItems: { id: Page; icon: string; label: string; sub: string }[] = [
    { id: 'fireworks', icon: '🎆', label: '烟花盛典', sub: '点击屏幕放羊年烟花' },
    { id: 'whispers', icon: '💌', label: '悄悄话', sub: '翻开每一封羊年信' },
    { id: 'card', icon: '🧧', label: '羊年贺卡', sub: '生成专属羊年贺卡' },
    { id: 'wish', icon: '🌙', label: '羊年许愿', sub: '对丁未的月亮许个愿' },
    { id: 'blessings', icon: '🤝', label: '互相祝福', sub: `和朋友们互送祝福 · ${online} 人在线` },
  ];

  return (
    <div className="relative w-full h-screen overflow-hidden select-none">
      {/* Layer 1: Silk background */}
      <SilkBackground />

      {/* Layer 2: Fireworks canvas (always running) */}
      <FireworksCanvas onExplosion={handleExplosion} canvasRef={canvasRef} />

      {/* Layer 3: UI Overlay */}
      <div className="fixed inset-0 z-20 pointer-events-none">

        {/* Welcome hint - personalized for 晓玟 */}
        <AnimatePresence>
          {!hasInteracted && (
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="text-center px-6">
                <div className="flex justify-center mb-3">
                  <GoatMascot size={110} />
                </div>
                <motion.p
                  className="text-[11px] sm:text-xs mb-3"
                  style={{
                    color: 'rgba(255, 215, 0, 0.5)',
                    fontFamily: FONT_SERIF,
                    letterSpacing: '0.45em',
                  }}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  2027 · 丁未羊年
                </motion.p>
                <motion.p
                  className="text-4xl sm:text-6xl font-bold mb-2"
                  style={GRADIENT_TITLE as any}
                  animate={{ scale: [1, 1.02, 1] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                >
                  羊年大吉
                </motion.p>
                <motion.p
                  className="text-xl sm:text-2xl mb-1"
                  style={{
                    color: 'rgba(255, 215, 0, 0.7)',
                    fontFamily: FONT_SERIF,
                    filter: 'drop-shadow(0 0 10px rgba(255, 215, 0, 0.2))',
                  }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  晓玟 ✨
                </motion.p>
                <motion.p
                  className="text-sm text-amber-200/40 mb-4"
                  style={{ fontFamily: FONT_SERIF }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1 }}
                >
                  三阳开泰 · 这是专门为你准备的小小惊喜
                </motion.p>
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.2 }}
                >
                  <Countdown />
                </motion.div>
                <motion.div
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-amber-200/80 text-sm pointer-events-auto cursor-pointer"
                  style={{
                    background: 'rgba(232, 54, 59, 0.15)',
                    border: '1px solid rgba(255, 215, 0, 0.2)',
                  }}
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <span>🐑</span>
                  <span>点击屏幕放一朵羊年烟花给你</span>
                </motion.div>
                <motion.button
                  onClick={event => {
                    event.stopPropagation();
                    setShowQr(true);
                  }}
                  className="mt-3 mx-auto flex w-fit items-center gap-1.5 px-4 py-1.5 rounded-full text-[11px] pointer-events-auto"
                  style={{
                    background: 'rgba(10, 5, 15, 0.5)',
                    border: '1px solid rgba(255, 215, 0, 0.15)',
                    color: 'rgba(255, 215, 0, 0.5)',
                    fontFamily: FONT_SERIF,
                    backdropFilter: 'blur(8px)',
                  }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.5 }}
                >
                  📱 扫码进入 / 分享本页
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Top bar */}
        <AnimatePresence>
          {hasInteracted && (
            <motion.div
              className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 py-3 pointer-events-auto"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              {/* Menu button */}
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="菜单"
                className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110"
                style={GLASS}
              >
                <span className="text-amber-400/70 text-sm">{menuOpen ? '✕' : '☰'}</span>
              </button>

              {/* Center: title with easter egg */}
              <button
                onClick={handleEasterEgg}
                className="px-4 py-1.5 rounded-full text-sm"
                style={{ ...GLASS, color: 'rgba(255, 215, 0, 0.6)', fontFamily: FONT_SANS }}
              >
                🐑 丁未羊年 · {explosionCount}
              </button>

              {/* Music toggle */}
              <button
                onClick={handleToggleMusic}
                className="w-10 h-10 rounded-full flex items-center justify-center text-base transition-all hover:scale-110"
                style={{
                  background: musicOn
                    ? 'linear-gradient(135deg, rgba(232, 54, 59, 0.3), rgba(184, 134, 11, 0.3))'
                    : 'rgba(10, 5, 15, 0.6)',
                  border: `1px solid ${musicOn ? 'rgba(255, 215, 0, 0.3)' : 'rgba(255, 215, 0, 0.15)'}`,
                  backdropFilter: 'blur(10px)',
                }}
              >
                {musicOn ? '🔊' : '🔇'}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 访问量统计 */}
        <VisitCounter />

        {/* 授权链接落地提示 */}
        <AnimatePresence>
          {accessNotice && (
            <motion.div
              className="absolute top-16 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full text-xs pointer-events-none whitespace-nowrap"
              style={{
                background: 'rgba(10, 5, 15, 0.88)',
                border: '1px solid rgba(255, 215, 0, 0.25)',
                color: 'rgba(255, 215, 0, 0.8)',
                backdropFilter: 'blur(10px)',
                fontFamily: FONT_SANS,
              }}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
            >
              🔑 已切换为「{accessNotice}」的视角 · 仅能查看授权内容
            </motion.div>
          )}
        </AnimatePresence>

        {/* Side menu */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              className="absolute top-14 left-3 w-56 rounded-2xl overflow-hidden pointer-events-auto"
              style={{
                background: 'rgba(10, 5, 15, 0.9)',
                border: '1px solid rgba(255, 215, 0, 0.15)',
                backdropFilter: 'blur(20px)',
                boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
              }}
              initial={{ opacity: 0, x: -20, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -20, scale: 0.95 }}
              transition={{ duration: 0.2 }}
            >
              {/* Menu header */}
              <div
                className="px-4 py-3"
                style={{
                  background: 'linear-gradient(135deg, rgba(232, 54, 59, 0.15), rgba(184, 134, 11, 0.1))',
                  borderBottom: '1px solid rgba(255, 215, 0, 0.1)',
                }}
              >
                <p className="text-sm" style={{ color: '#FFD700', fontFamily: FONT_SANS }}>
                  ✨ 晓玟的羊年惊喜
                </p>
              </div>

              {menuItems.map((item, idx) => (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.id === 'fireworks') {
                      setCurrentPage('fireworks');
                    } else {
                      setCurrentPage(item.id);
                    }
                    setMenuOpen(false);
                  }}
                  className="w-full px-4 py-3 flex items-start gap-3 transition-all hover:bg-white/5 text-left"
                  style={{
                    borderBottom: idx < menuItems.length - 1 ? '1px solid rgba(255, 215, 0, 0.05)' : 'none',
                  }}
                >
                  <span className="text-lg mt-0.5">{item.icon}</span>
                  <div>
                    <p className="text-sm" style={{
                      color: currentPage === item.id ? '#FFD700' : 'rgba(255, 215, 0, 0.6)',
                      fontFamily: FONT_SANS,
                    }}>
                      {item.label}
                    </p>
                    <p className="text-xs" style={{ color: 'rgba(255, 215, 0, 0.3)' }}>
                      {item.sub}
                    </p>
                  </div>
                </button>
              ))}

              {/* 二维码入口 */}
              <button
                onClick={() => {
                  setShowQr(true);
                  setMenuOpen(false);
                }}
                className="w-full px-4 py-3 flex items-start gap-3 transition-all hover:bg-white/5 text-left"
                style={{ borderTop: '1px solid rgba(255, 215, 0, 0.05)' }}
              >
                <span className="text-lg mt-0.5">📱</span>
                <div>
                  <p className="text-sm" style={{ color: 'rgba(255, 215, 0, 0.6)', fontFamily: FONT_SANS }}>
                    扫码进入
                  </p>
                  <p className="text-xs" style={{ color: 'rgba(255, 215, 0, 0.3)' }}>
                    生成二维码，发给朋友扫一扫
                  </p>
                </div>
              </button>

              {/* Menu footer - subtle hint */}
              <div
                className="px-4 py-2 text-center"
                style={{
                  borderTop: '1px solid rgba(255, 215, 0, 0.05)',
                }}
              >
                <p className="text-xs" style={{ color: 'rgba(255, 180, 180, 0.3)', fontFamily: FONT_SERIF }}>
                  丁未羊年 · 每一处都藏着小心思 🐑
                </p>
                <p className="text-[10px] mt-0.5" style={{ color: 'rgba(255, 215, 0, 0.25)', fontFamily: FONT_SERIF }}>
                  公开静态页 · 内容仅保存在本机浏览器
                </p>
                <div className="mt-1.5">
                  <VisitStatsBlock />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom subtle text - rotating love notes */}
        <AnimatePresence>
          {hasInteracted && currentPage === 'fireworks' && (
            <BottomLoveNote />
          )}
        </AnimatePresence>

        {/* 羊年吉祥物 - 桌面端右下角 */}
        <AnimatePresence>
          {hasInteracted && currentPage === 'fireworks' && (
            <motion.div
              className="absolute bottom-5 right-5 hidden sm:block pointer-events-none"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 0.9, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
            >
              <GoatMascot size={76} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* 收到朋友的祝福 */}
        <AnimatePresence>
          {incoming && currentPage !== 'blessings' && (
            <motion.div
              className="absolute bottom-20 left-1/2 -translate-x-1/2 z-30 pointer-events-auto w-[86%] max-w-xs rounded-2xl px-4 py-3"
              style={{
                background: 'rgba(20, 8, 12, 0.94)',
                border: '1px solid rgba(255, 215, 0, 0.3)',
                boxShadow: '0 12px 40px rgba(0, 0, 0, 0.5)',
                backdropFilter: 'blur(12px)',
              }}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
            >
              <p className="text-xs mb-1" style={{ color: 'rgba(255, 215, 0, 0.6)', fontFamily: FONT_SANS }}>
                💌 收到来自 {incoming.from} 的祝福
              </p>
              <p className="text-sm" style={{ color: 'rgba(255, 232, 205, 0.9)', fontFamily: FONT_SERIF, lineHeight: 1.7 }}>
                「{incoming.text}」
              </p>
              <div className="flex justify-end gap-3 mt-2">
                <button
                  onClick={() => {
                    setCurrentPage('blessings');
                    dismissIncoming();
                  }}
                  className="text-xs"
                  style={{ color: '#FFD700' }}
                >
                  去回一句
                </button>
                <button onClick={dismissIncoming} className="text-xs" style={{ color: 'rgba(255, 215, 0, 0.4)' }}>
                  收下啦
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Layer 4: Ink transition overlay */}
      <InkTransition show={showInk} />

      {/* Layer 5: Page modals */}
      <AnimatePresence>
        {currentPage === 'whispers' && (
          <SecretWhispers
            onClose={() => setCurrentPage('fireworks')}
            identity={name}
            onIdentityChange={setName}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {currentPage === 'card' && <CardGenerator onClose={() => setCurrentPage('fireworks')} />}
      </AnimatePresence>
      <AnimatePresence>
        {currentPage === 'wish' && (
          <WishPage
            onClose={() => setCurrentPage('fireworks')}
            identity={name}
            onIdentityChange={setName}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {currentPage === 'blessings' && (
          <BlessingWall
            onClose={() => setCurrentPage('fireworks')}
            blessings={blessings}
            name={name}
            setName={setName}
            online={online}
            send={send}
            shareLink={shareLink}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showQr && <QrEntry onClose={() => setShowQr(false)} />}
      </AnimatePresence>

      {/* Easter egg overlay */}
      <AnimatePresence>
        {showEasterEgg && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="text-center px-8 py-10 rounded-3xl"
              style={{
                background: 'rgba(10, 5, 15, 0.95)',
                border: '2px solid rgba(255, 215, 0, 0.3)',
                boxShadow: '0 0 60px rgba(232, 54, 59, 0.2), 0 0 120px rgba(255, 215, 0, 0.1)',
              }}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ type: 'spring', damping: 15 }}
            >
              <motion.p
                className="text-4xl mb-4"
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                💝
              </motion.p>
              <p
                className="text-lg mb-2"
                style={{
                  color: '#FFD700',
                  fontFamily: FONT_SERIF,
                  lineHeight: '2',
                }}
              >
                你发现了一个羊年彩蛋！
              </p>
              <p
                className="text-base"
                style={{
                  color: 'rgba(255, 180, 180, 0.8)',
                  fontFamily: FONT_SERIF,
                  lineHeight: '2',
                }}
              >
                「晓玟，羊年的每一颗星星
              </p>
              <p
                className="text-base"
                style={{
                  color: 'rgba(255, 180, 180, 0.8)',
                  fontFamily: FONT_SERIF,
                  lineHeight: '2',
                }}
              >
                都不及你眼中的光亮」
              </p>
              <p
                className="text-base mt-2"
                style={{
                  color: 'rgba(255, 215, 0, 0.9)',
                  fontFamily: FONT_SERIF,
                  lineHeight: '2',
                }}
              >
                爱你~ ❤️
              </p>
              <motion.div
                className="mt-4 flex justify-center gap-2"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                {['🐑', '✨', '💫', '⭐', '💫', '✨', '🐑'].map((s, i) => (
                  <span key={i} className="text-sm">{s}</span>
                ))}
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Bottom floating love notes that rotate
function BottomLoveNote() {
  const notes = [
    '每一朵烟花绽放，都在替我说想你',
    '三阳开泰，愿你羊年万事顺遂',
    '你是新年里最好的惊喜',
    '想和你在羊年看遍每一场烟花',
    '有些话，只敢藏在烟花里',
  ];

  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIdx(prev => (prev + 1) % notes.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <motion.div
      className="absolute bottom-6 left-0 right-0 flex justify-center"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
    >
      <AnimatePresence mode="wait">
        <motion.p
          key={idx}
          className="px-5 py-2 rounded-full text-xs"
          style={{
            color: 'rgba(255, 180, 180, 0.4)',
            background: 'rgba(10, 5, 15, 0.4)',
            backdropFilter: 'blur(8px)',
            fontFamily: FONT_SERIF,
            border: '1px solid rgba(255, 180, 180, 0.08)',
          }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.8 }}
        >
          「{notes[idx]}」
        </motion.p>
      </AnimatePresence>
    </motion.div>
  );
}

export default App;