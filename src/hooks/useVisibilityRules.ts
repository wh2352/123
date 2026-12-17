import { useCallback, useEffect, useState } from 'react';
import { VisibilityRule, normalizeRule } from '../utils/visibility';

function loadRules(key: string): Record<string, VisibilityRule> {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : {};
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const result: Record<string, VisibilityRule> = {};
    for (const [id, rule] of Object.entries(parsed)) {
      if (rule && typeof rule === 'object') result[id] = normalizeRule(rule as Partial<VisibilityRule>);
    }
    return result;
  } catch {
    return {};
  }
}

function saveRules(key: string, rules: Record<string, VisibilityRule>) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(key, JSON.stringify(rules));
  } catch {
    // 忽略存储失败
  }
}

/** 按条目 id 保存可见范围（悄悄话这类静态内容用） */
export function useVisibilityRules(storageKey: string, identity: string) {
  const [rules, setRules] = useState<Record<string, VisibilityRule>>(() => loadRules(storageKey));

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === storageKey) setRules(loadRules(storageKey));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [storageKey]);

  const getRule = useCallback(
    (id: string): VisibilityRule => normalizeRule(rules[id], identity),
    [rules, identity]
  );

  const setRule = useCallback(
    (id: string, next: Partial<VisibilityRule>) => {
      setRules(prev => {
        const base = normalizeRule(prev[id], identity);
        const updated = {
          ...prev,
          [id]: normalizeRule(
            {
              visibility: next.visibility ?? base.visibility,
              allow: next.allow ?? base.allow,
              author: next.author ?? base.author,
            },
            identity
          ),
        };
        saveRules(storageKey, updated);
        return updated;
      });
    },
    [storageKey, identity]
  );

  return { getRule, setRule };
}
