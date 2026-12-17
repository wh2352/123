import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FONT_SANS, FONT_SERIF, GOLD } from '../ui';
import { getCountdown, pad2 } from '../utils/countdown';

/** 首页倒计时：距 2027 丁未羊年春节 */
export default function Countdown() {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const value = getCountdown(now);

  return (
    <div className="mb-7">
      <p
        className="text-[10px] mb-2"
        style={{ color: 'rgba(255, 215, 0, 0.4)', letterSpacing: '0.35em', fontFamily: FONT_SERIF }}
      >
        距离丁未羊年春节
      </p>

      {value.done ? (
        <motion.p
          className="text-base sm:text-lg"
          style={{ color: GOLD, fontFamily: FONT_SERIF, letterSpacing: '0.15em' }}
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          🎉 羊年已至 · 新春快乐 🎉
        </motion.p>
      ) : (
        <div className="flex items-start justify-center gap-1.5 sm:gap-2">
          {[
            { label: '天', value: String(value.days) },
            { label: '时', value: pad2(value.hours) },
            { label: '分', value: pad2(value.minutes) },
            { label: '秒', value: pad2(value.seconds) },
          ].map((cell, index) => (
            <div key={cell.label} className="flex items-start gap-1.5 sm:gap-2">
              {index > 0 && (
                <span className="text-lg leading-9" style={{ color: 'rgba(255, 215, 0, 0.35)' }}>
                  :
                </span>
              )}
              <div
                className="w-12 sm:w-14 py-1.5 rounded-xl text-center"
                style={{
                  background: 'rgba(10, 5, 15, 0.55)',
                  border: '1px solid rgba(255, 215, 0, 0.18)',
                  backdropFilter: 'blur(8px)',
                }}
              >
                <p
                  className="text-lg sm:text-xl leading-7"
                  style={{ color: GOLD, fontFamily: FONT_SANS, fontVariantNumeric: 'tabular-nums' }}
                >
                  {cell.value}
                </p>
                <p className="text-[9px]" style={{ color: 'rgba(255, 215, 0, 0.35)', fontFamily: FONT_SERIF }}>
                  {cell.label}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
