import { useEffect, useState } from 'react';
import { remainingSeconds } from './tribunal.js';
import { request } from './api.js';

export function useAppealSlaTimer(deadline, initialOffset) {
  const [remaining, setRemaining] = useState(() =>
    remainingSeconds(deadline, Date.now() + initialOffset),
  );
  useEffect(() => {
    let offset = initialOffset;
    const controller = new AbortController();
    function tick() {
      setRemaining(remainingSeconds(deadline, Date.now() + offset));
    }
    async function resync() {
      if (document.visibilityState !== 'visible') return;
      tick();
      const sent = Date.now();
      try {
        const { now } = await request('time', { signal: controller.signal });
        if (!controller.signal.aborted) {
          offset = now - (sent + Date.now()) / 2;
          tick();
        }
      } catch {
        /* Keep the last clock offset when the connection drops. */
      }
    }
    tick();
    const timer = setInterval(tick, 250);
    document.addEventListener('visibilitychange', resync);
    return () => {
      controller.abort();
      clearInterval(timer);
      document.removeEventListener('visibilitychange', resync);
    };
  }, [deadline, initialOffset]);
  return remaining;
}
