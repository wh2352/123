// 首页倒计时：距 2027 丁未羊年春节（2027-02-06 00:00 Asia/Shanghai）

export const SPRING_FESTIVAL_TS = Date.UTC(2027, 1, 5, 16, 0, 0); // = 2027-02-06T00:00:00+08:00

export interface CountdownValue {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  done: boolean;
}

export function getCountdown(now: number, target = SPRING_FESTIVAL_TS): CountdownValue {
  const diff = Math.max(0, target - now);
  const totalSeconds = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    done: diff <= 0,
  };
}

export function pad2(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}

export function countdownText(value: CountdownValue): string {
  if (value.done) return '羊年已至 · 新春快乐';
  return `${value.days} 天 ${pad2(value.hours)}:${pad2(value.minutes)}:${pad2(value.seconds)}`;
}
