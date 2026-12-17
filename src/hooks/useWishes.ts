import { useCallback, useEffect, useState } from 'react';
import { Visibility, VisibilityRule } from '../utils/visibility';
import { WISH_KEY, Wish, appendWish, createWish, loadWishes, removeWish, saveWishes, updateWishRule } from '../utils/wishes';

/** 许愿列表：本地持久化 + 跨标签页 storage 同步 */
export function useWishes() {
  const [wishes, setWishes] = useState<Wish[]>(() => loadWishes());

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === WISH_KEY) setWishes(loadWishes());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const add = useCallback(
    (input: { text: string; author: string; visibility: Visibility; allow?: string[] }) => {
      const wish = createWish(input);
      if (!wish) return null;
      setWishes(prev => {
        const next = appendWish(prev, wish);
        saveWishes(next);
        return next;
      });
      return wish;
    },
    []
  );

  const setRule = useCallback((id: string, rule: Partial<VisibilityRule>) => {
    setWishes(prev => {
      const next = updateWishRule(prev, id, rule);
      saveWishes(next);
      return next;
    });
  }, []);

  const remove = useCallback((id: string) => {
    setWishes(prev => {
      const next = removeWish(prev, id);
      saveWishes(next);
      return next;
    });
  }, []);

  return { wishes, add, setRule, remove };
}
