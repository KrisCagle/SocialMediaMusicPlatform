import { useEffect, useRef, useState } from 'react';

// Reads frequency data from the PlayerContext's AnalyserNode and
// maps energy levels to dance animation class names.
// The AnalyserNode is NOT recreated here — it's shared from PlayerContext.

function detectEnergy(analyserNode) {
  if (!analyserNode) return { bass: 0, mid: 0, energy: 0 };
  const data = new Uint8Array(analyserNode.frequencyBinCount);
  analyserNode.getByteFrequencyData(data);

  const bass = data.slice(0, 10).reduce((a, b) => a + b, 0) / 10;
  const mid  = data.slice(10, 100).reduce((a, b) => a + b, 0) / 90;

  return { bass, mid, energy: (bass + mid) / 2 };
}

const BASE_ANIMATION = {
  idle:     'idle',
  bounce:   'dance-bounce',
  sway:     'dance-sway',
  jump:     'dance-jump',
  headbob:  'dance-headbob',
  'arms-up':'dance-arms-up',
};

function resolveAnimation(chosen, { bass, mid, energy }) {
  if (chosen === 'idle') return 'idle';
  const base = BASE_ANIMATION[chosen] || 'idle';
  // Without music, just play the base move so buttons feel responsive
  if (energy < 20) return base;
  // With music, intensity gates upgrade or downgrade the animation
  switch (chosen) {
    case 'bounce':    return bass > 80  ? 'dance-bounce' : 'dance-sway';
    case 'sway':      return 'dance-sway';
    case 'jump':      return bass > 140 ? 'dance-jump'   : energy > 60 ? 'dance-bounce' : 'dance-sway';
    case 'headbob':   return mid  > 100 ? 'dance-headbob': 'dance-sway';
    case 'arms-up':   return energy > 120 ? 'dance-arms-up' : 'dance-bounce';
    default:          return base;
  }
}

export function useAvatarAnimation(analyserRef, chosenMove = 'bounce') {
  const [animation, setAnimation] = useState(() => BASE_ANIMATION[chosenMove] || 'idle');
  const rafRef = useRef(null);

  // Snap to the new move immediately when the user clicks a dance button
  useEffect(() => {
    setAnimation(BASE_ANIMATION[chosenMove] || 'idle');
  }, [chosenMove]);

  useEffect(() => {
    let lastUpdate = 0;

    function tick(now) {
      rafRef.current = requestAnimationFrame(tick);
      // Update at ~12fps to avoid thrashing React — animation CSS handles smoothness
      if (now - lastUpdate < 80) return;
      lastUpdate = now;

      const energy = detectEnergy(analyserRef?.current);
      setAnimation(resolveAnimation(chosenMove, energy));
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [analyserRef, chosenMove]);

  return animation;
}
