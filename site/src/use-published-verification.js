import {useEffect, useState} from 'react';
import {fetchPublishedNightly, fetchPublishedSnapshot, latestPublishedSnapshot} from './value-stream-snapshot.mjs';

export default function usePublishedVerification(includeNightly = false) {
  const [snapshot, setSnapshot] = useState(null);
  const [nightly, setNightly] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    let refreshing = false;
    const refresh = async () => {
      if (refreshing || document.visibilityState === 'hidden') return;
      refreshing = true;
      try {
        const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(15_000)]);
        const fetches = [fetchPublishedSnapshot(signal).then(result => {
          if (!controller.signal.aborted) setSnapshot(previous => latestPublishedSnapshot(previous, result));
        })];
        if (includeNightly) fetches.push(fetchPublishedNightly(signal).then(result => {
          if (!controller.signal.aborted) setNightly(previous =>
            Date.parse(previous?.completedAt) > Date.parse(result.completedAt) ? previous : result);
        }));
        await Promise.allSettled(fetches);
      } finally {
        refreshing = false;
      }
    };
    refresh();
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [includeNightly]);
  return {snapshot, nightly};
}
