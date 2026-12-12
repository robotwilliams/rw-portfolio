import { useCallback, useEffect, useState } from "react";

// Loads JSON from the content API
export function useContent<T>(name: string) {
  const [data, setData] = useState<T | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(
    () =>
      fetch(`/api/content/${name}`, { cache: "no-store" })
        .then((response) => {
          if (!response.ok) throw new Error(response.statusText);
          return response.json();
        })
        .then(setData)
        .catch(() => setFailed(true)),
    [name]
  );

  useEffect(() => {
    void load();
  }, [load]);

  const retry = () => {
    setFailed(false);
    void load();
  };

  return { data, failed, retry };
}
