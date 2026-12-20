import { useCallback, useEffect, useRef, useState } from 'react';

const PARAM = 'parcel';

function readParcelId(): number | null {
  const value = new URLSearchParams(window.location.search).get(PARAM);
  const id = Number(value);

  return value !== null && Number.isSafeInteger(id) && id > 0 ? id : null;
}

export function useParcelUrl(onNavigate: () => void) {
  const [parcelId, setParcelId] = useState(readParcelId);
  const onNavigateRef = useRef(onNavigate);

  useEffect(() => {
    onNavigateRef.current = onNavigate;
  }, [onNavigate]);

  useEffect(() => {
    const handlePopState = () => {
      setParcelId(readParcelId());
      onNavigateRef.current();
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const select = useCallback((id: number | null) => {
    if (readParcelId() === id) {
      return;
    }

    const url = new URL(window.location.href);
    if (id === null) {
      url.searchParams.delete(PARAM);
    } else {
      url.searchParams.set(PARAM, String(id));
    }

    window.history.pushState(null, '', url);
    setParcelId(id);
  }, []);

  return [parcelId, select] as const;
}
