import { useEffect, useState } from "react";
export function useDebounced<T>(value: T, delay = 300) {
  const [current, setCurrent] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setCurrent(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return current;
}
