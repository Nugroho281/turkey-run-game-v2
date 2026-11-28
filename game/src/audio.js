// Synthesised sound for DINNER BELL DASH: no audio files, no network,
// just a WebAudio oscillator shaped into the game's little noises. The
// board stays silent until the first user gesture creates its context,
// and every call is guarded so a browser without audio never breaks play.
export function createSoundboard() {
  let ctx = null;
  let muted = false;
  let gobbleStep = 0;

  function ensure() {
    if (ctx) return ctx;
    try {
      const Ctor = window.AudioContext ?? window.webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  // One shaped tone: a quick attack, an exponential fall, then silence.
  function tone(freq, dur, type, gain, slideTo = 0) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    try {
      if (ac.state === 'suspended') void ac.resume();
      const osc = ac.createOscillator();
      const amp = ac.createGain();
      const now = ac.currentTime;
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
      amp.gain.setValueAtTime(gain, now);
      amp.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(amp);
      amp.connect(ac.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch {
      // A tone that cannot play is not worth crashing the game over.
    }
  }

  function setMuted(value) {
    muted = Boolean(value);
    return muted;
  }

  function isMuted() {
    return muted;
  }

  return {
    setMuted,
    isMuted,
    // A short rising chirp for a hop.
    hop() {
      tone(280, 0.16, 'sine', 0.16, 620);
    },
    // A bright two-note peck for a corn cob.
    corn() {
      tone(880, 0.07, 'triangle', 0.14);
      setTimeout(() => tone(1320, 0.09, 'triangle', 0.12), 55);
    },
    // A low thud for taking a hit.
    thud() {
      tone(140, 0.22, 'sawtooth', 0.2, 55);
    },
    // The GOBBLE BURST: three descending gobbles, one per call.
    burst() {
      const notes = [520, 420, 330];
      const freq = notes[gobbleStep % notes.length];
      gobbleStep += 1;
      tone(freq, 0.12, 'square', 0.1, freq * 0.6);
    },
    // A rising arpeggio for escaping to the Forest Gate.
    win() {
      [523, 659, 784, 1047].forEach((freq, i) => {
        setTimeout(() => tone(freq, 0.18, 'triangle', 0.14), i * 95);
      });
    },
    // A falling line for getting caught.
    lose() {
      [392, 330, 262, 196].forEach((freq, i) => {
        setTimeout(() => tone(freq, 0.2, 'sawtooth', 0.1), i * 110);
      });
    },
    // A soft click for starting and restarting.
    click() {
      tone(660, 0.06, 'sine', 0.1);
    },
  };
}
