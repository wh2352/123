import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Blessing,
  NAME_KEY,
  STORAGE_KEY,
  appendBlessing,
  createBlessing,
  decodeBlessing,
  encodeBlessing,
  loadBlessings,
  saveBlessings,
} from '../utils/blessings';

const CHANNEL = 'goat2027:blessings';
const CONSUMED_KEY = 'goat2027:consumed';

/** 祝福的实时状态：跨标签页广播 + 分享链接 + 在线人数 */
export function useBlessings() {
  const [blessings, setBlessings] = useState<Blessing[]>(() => loadBlessings());
  const [name, setNameState] = useState(() => {
    try {
      return localStorage.getItem(NAME_KEY) || '';
    } catch {
      return '';
    }
  });
  const [online, setOnline] = useState(1);
  const [incoming, setIncoming] = useState<Blessing | null>(null);

  const tabId = useRef(Math.random().toString(36).slice(2));
  const channel = useRef<BroadcastChannel | null>(null);
  const peers = useRef(new Map<string, number>());
  const incomingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const commit = useCallback((blessing: Blessing, notify: boolean) => {
    setBlessings(prev => {
      const next = appendBlessing(prev, blessing);
      saveBlessings(next);
      return next;
    });
    if (notify) {
      setIncoming(blessing);
      if (incomingTimer.current) clearTimeout(incomingTimer.current);
      incomingTimer.current = setTimeout(() => setIncoming(null), 6000);
    }
  }, []);

  // 落地分享链接里的祝福（同一链接只消费一次）
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('bless');
    if (!code) return;

    const data = decodeBlessing(code);
    if (data && sessionStorage.getItem(CONSUMED_KEY) !== code) {
      sessionStorage.setItem(CONSUMED_KEY, code);
      commit(createBlessing(data.from, data.text), true);
    }
    params.delete('bless');
    const query = params.toString();
    window.history.replaceState(null, '', window.location.pathname + (query ? `?${query}` : ''));
  }, [commit]);

  // 跨标签页实时同步与在线心跳
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;

    const ch = new BroadcastChannel(CHANNEL);
    channel.current = ch;

    ch.onmessage = event => {
      const msg = event.data;
      if (!msg) return;
      if (msg.type === 'blessing') {
        commit(msg.blessing, true);
      } else if (msg.type === 'hello') {
        peers.current.set(msg.id, Date.now());
        ch.postMessage({ type: 'here', id: tabId.current });
        setOnline(peers.current.size + 1);
      } else if (msg.type === 'here' || msg.type === 'ping') {
        peers.current.set(msg.id, Date.now());
        setOnline(peers.current.size + 1);
      } else if (msg.type === 'bye') {
        peers.current.delete(msg.id);
        setOnline(peers.current.size + 1);
      }
    };

    ch.postMessage({ type: 'hello', id: tabId.current });

    const timer = setInterval(() => {
      const now = Date.now();
      for (const [id, ts] of peers.current) if (now - ts > 12000) peers.current.delete(id);
      setOnline(peers.current.size + 1);
      ch.postMessage({ type: 'ping', id: tabId.current });
    }, 4000);

    const bye = () => ch.postMessage({ type: 'bye', id: tabId.current });
    window.addEventListener('beforeunload', bye);

    return () => {
      clearInterval(timer);
      window.removeEventListener('beforeunload', bye);
      ch.close();
      channel.current = null;
    };
  }, [commit]);

  // 无 BroadcastChannel 时退回 storage 事件同步
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) setBlessings(loadBlessings());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    return () => {
      if (incomingTimer.current) clearTimeout(incomingTimer.current);
    };
  }, []);

  const setName = useCallback((value: string) => {
    setNameState(value);
    try {
      localStorage.setItem(NAME_KEY, value);
    } catch {
      // 忽略存储失败
    }
  }, []);

  const send = useCallback(
    (text: string) => {
      if (!text.trim()) return null;
      const blessing = createBlessing(name, text);
      commit(blessing, false);
      channel.current?.postMessage({ type: 'blessing', blessing });
      return blessing;
    },
    [name, commit]
  );

  const shareLink = useCallback((blessing: Blessing) => {
    const url = new URL(window.location.href);
    url.search = `?bless=${encodeBlessing(blessing.from, blessing.text)}`;
    url.hash = '';
    return url.toString();
  }, []);

  return {
    blessings,
    name,
    setName,
    send,
    online,
    incoming,
    dismissIncoming: () => setIncoming(null),
    shareLink,
  };
}
