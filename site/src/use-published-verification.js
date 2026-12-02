import {useEffect, useState} from 'react';
import {comparePublishedTime, fetchPublishedNightly, fetchValueStreamSnapshot, latestPublishedSnapshot} from './value-stream-snapshot.mjs';

export default function usePublishedVerification(includeNightly = false) {
  const [snapshot, setSnapshot] = useState(null);
  const [nightly, setNightly] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    let pending;
    const refresh = async () => {
      if (pending || document.visibilityState === 'hidden') return;
      const request = new AbortController();
      pending = request;
      const deadline = window.setTimeout(() => request.abort(), 15_000);
      try {
        const {signal} = request;
        const fetches = [fetchValueStreamSnapshot(signal).then(result => {
          if (!controller.signal.aborted) setSnapshot(previous => latestPublishedSnapshot(previous, result));
        })];
        if (includeNightly) fetches.push(fetchPublishedNightly(signal).then(result => {
          if (!controller.signal.aborted) setNightly(previous =>
            comparePublishedTime(previous?.completedAt, result.completedAt) > 0 ? previous : result);
        }));
        await Promise.allSettled(fetches);
      } finally {
        window.clearTimeout(deadline);
        pending = undefined;
      }
    };
    refresh();
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      controller.abort();
      pending?.abort();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [includeNightly]);
  return {snapshot, nightly};
}
