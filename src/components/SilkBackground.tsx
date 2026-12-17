// 红金交织丝绸纹理背景 + 丁未羊年氛围
export default function SilkBackground() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden">
      {/* 底色 */}
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(135deg, #1a0a0a 0%, #0d0508 30%, #150a12 60%, #0a0510 100%)' }}
      />

      {/* 巨型「羊」字水印 */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <span
          style={{
            fontSize: '46vh',
            lineHeight: 1,
            color: 'rgba(255, 215, 0, 0.028)',
            fontFamily: '"SimSun", "STSong", serif',
            fontWeight: 'bold',
          }}
        >
          羊
        </span>
      </div>

      {/* 丝绸斜纹 */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 2px, rgba(232, 54, 59, 0.08) 2px, rgba(232, 54, 59, 0.08) 4px),
            repeating-linear-gradient(-45deg, transparent, transparent 2px, rgba(255, 215, 0, 0.06) 2px, rgba(255, 215, 0, 0.06) 4px)`,
        }}
      />

      {/* 红金光晕 */}
      <div
        className="absolute -top-20 -left-20 w-96 h-96 rounded-full opacity-15"
        style={{ background: 'radial-gradient(circle, rgba(232, 54, 59, 0.6) 0%, transparent 70%)' }}
      />
      <div
        className="absolute -bottom-20 -right-20 w-96 h-96 rounded-full opacity-15"
        style={{ background: 'radial-gradient(circle, rgba(232, 54, 59, 0.6) 0%, transparent 70%)' }}
      />
      <div className="absolute top-0 left-0 right-0 h-1 opacity-40" style={{ background: 'linear-gradient(90deg, transparent, #FFD700, transparent)' }} />
      <div className="absolute bottom-0 left-0 right-0 h-1 opacity-40" style={{ background: 'linear-gradient(90deg, transparent, #FFD700, transparent)' }} />

      {/* 丝绸水波 + 祥云回纹 */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.045]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="silkWave" x="0" y="0" width="200" height="200" patternUnits="userSpaceOnUse">
            <path d="M0 100 Q50 80 100 100 T200 100" stroke="#FFD700" strokeWidth="0.5" fill="none" />
            <path d="M0 120 Q50 100 100 120 T200 120" stroke="#E8363B" strokeWidth="0.5" fill="none" />
            <path d="M0 140 Q50 120 100 140 T200 140" stroke="#FFD700" strokeWidth="0.3" fill="none" />
          </pattern>
          <pattern id="xiangyun" x="0" y="0" width="160" height="160" patternUnits="userSpaceOnUse">
            <path d="M20 120 a18 18 0 1 1 18 -18 a13 13 0 1 1 -13 13 a8 8 0 1 1 8 -8" stroke="#FFD700" strokeWidth="1" fill="none" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#silkWave)" />
        <rect width="100%" height="100%" fill="url(#xiangyun)" />
      </svg>

      {/* 竖排祝语 */}
      <div
        className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none select-none"
        style={{
          writingMode: 'vertical-rl',
          color: 'rgba(255, 215, 0, 0.13)',
          fontFamily: '"SimSun", "STSong", serif',
          fontSize: '15px',
          letterSpacing: '0.5em',
          lineHeight: 1.8,
        }}
      >
        丁未羊年 · 三阳开泰
      </div>

      {/* 羊年印章 */}
      <div
        className="absolute bottom-6 left-6 grid grid-cols-2 gap-y-0.5 pointer-events-none select-none"
        style={{
          width: '52px',
          padding: '6px',
          borderRadius: '8px',
          border: '2px solid rgba(232, 54, 59, 0.3)',
          background: 'rgba(232, 54, 59, 0.06)',
          transform: 'rotate(-6deg)',
        }}
      >
        {['丁', '未', '羊', '年'].map(char => (
          <span
            key={char}
            className="text-center"
            style={{ fontSize: '13px', lineHeight: '20px', color: 'rgba(232, 54, 59, 0.55)', fontFamily: '"SimSun", "STSong", serif' }}
          >
            {char}
          </span>
        ))}
      </div>

      {/* 四角描边 */}
      <div className="absolute top-4 left-4 w-16 h-16 border-t-2 border-l-2 border-amber-600/30 rounded-tl-lg" />
      <div className="absolute top-4 right-4 w-16 h-16 border-t-2 border-r-2 border-amber-600/30 rounded-tr-lg" />
      <div className="absolute bottom-4 left-4 w-16 h-16 border-b-2 border-l-2 border-amber-600/30 rounded-bl-lg" />
      <div className="absolute bottom-4 right-4 w-16 h-16 border-b-2 border-r-2 border-amber-600/30 rounded-br-lg" />
    </div>
  );
}
