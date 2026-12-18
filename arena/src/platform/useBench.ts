import { createContext, useContext, useState, useEffect } from "react";
export const BenchContext = createContext("");
export function useBench<T>(name: string, initial: T) {
  const key = useContext(BenchContext) + ":" + name;
  const [value, set] = useState<T>(() => {
    try {
      const raw = sessionStorage.getItem(key);
      if (raw !== null) return JSON.parse(raw) as T;
    } catch {}
    return initial;
  });
  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value]);
  return [value, set] as const;
}
