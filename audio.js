/**
 * Web Audio API sound effects + looping New Year celebration music box track.
 * Plays completely offline with zero external audio assets or copyright issues.
 */
(function () {
  // Cheerful festive melody inspired by "Auld Lang Syne" (frequencies in Hz, duration in beats)
  const MELODY = [
    [261.63, 1],   // C4
    [349.23, 1.5], // F4
    [349.23, 0.5], // F4
    [349.23, 1],   // F4
    [440.00, 1],   // A4
    [392.00, 1.5], // G4
    [349.23, 0.5], // F4
    [392.00, 1],   // G4
    [440.00, 0.5], // A4
    [392.00, 0.5], // G4
    [349.23, 1.5], // F4
    [349.23, 0.5], // F4
    [440.00, 1],   // A4
    [523.25, 1],   // C5
    [587.33, 3],   // D5
    [587.33, 1],   // D5
    [523.25, 1.5], // C5
    [440.00, 0.5], // A4
    [440.00, 1],   // A4
    [349.23, 1],   // F4
    [392.00, 1.5], // G4
    [349.23, 0.5], // F4
    [392.00, 1],   // G4
    [440.00, 0.5], // A4
    [392.00, 0.5], // G4
    [349.23, 1.5], // F4
    [293.66, 0.5], // D4
    [293.66, 1],   // D4
    [261.63, 1],   // C4
    [349.23, 3],   // F4
  ];

  // Soft warm bass accompaniment
  const BASS_CHORDS = [174.61, 174.61, 130.81, 174.61, 233.08, 174.61, 130.81, 174.61];

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.musicTimer = null;
      this.musicPlaying = false;
      this.noteIndex = 0;
      this.bassIndex = 0;
      this.tempo = 0.42; // seconds per beat (~142 BPM cheerful waltz feel)
      this.catAudio = new Audio("./public/cat-singing.mp3?v=3");
      this.catAudio.loop = true;
      this.catAudio.volume = 0.92;
      this.inCatScene = false;
      this.inVideoFinale = false;
    }

    unlock() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggle() {
      this.enabled = !this.enabled;
      if (this.enabled) {
        this.unlock();
        this.playClick();
        if (this.inCatScene) {
          this.catAudio.play().catch(() => {});
        } else if (!this.inVideoFinale && this.musicPlaying) {
          this.scheduleNextNote();
        }
      } else {
        clearTimeout(this.musicTimer);
        this.catAudio.pause();
      }
      return this.enabled;
    }

    playCatSinging() {
      this.inCatScene = true;
      this.inVideoFinale = false;
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
      if (!this.enabled) return;
      this.catAudio.currentTime = 0;
      this.catAudio.play().catch(() => {});
    }

    stopCatSinging(resumeMusic = true) {
      this.inCatScene = false;
      this.inVideoFinale = false;
      this.catAudio.pause();
      this.catAudio.currentTime = 0;
      if (resumeMusic && this.enabled && this.musicPlaying && !this.musicTimer) {
        this.scheduleNextNote();
      }
    }

    pauseMusicForVideo() {
      this.inCatScene = false;
      this.inVideoFinale = true;
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
      this.catAudio.pause();
      this.catAudio.currentTime = 0;
    }

    startMusic() {
      this.musicPlaying = true;
      if (!this.enabled) return;
      this.unlock();
      if (this.musicTimer) return;
      this.noteIndex = 0;
      this.bassIndex = 0;
      this.scheduleNextNote();
    }

    stopMusic() {
      this.musicPlaying = false;
      this.inCatScene = false;
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
      this.catAudio.pause();
      this.catAudio.currentTime = 0;
    }

    scheduleNextNote() {
      if (!this.enabled || !this.musicPlaying) {
        this.musicTimer = null;
        return;
      }
      const ctx = this.unlock();
      if (!ctx) return;

      const [freq, beats] = MELODY[this.noteIndex % MELODY.length];
      const dur = beats * this.tempo;
      const now = ctx.currentTime;

      // Sparkling music-box lead
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      overtone.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      overtone.frequency.setValueAtTime(freq * 2, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + dur * 1.15);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.018, now);
      overtoneGain.gain.exponentialRampToValueAtTime(0.0005, now + dur * 0.7);

      osc.connect(gain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + dur * 1.2);
      overtone.stop(now + dur * 0.8);

      // Gentle bass pulse every 4 notes
      if (this.noteIndex % 4 === 0) {
        const bFreq = BASS_CHORDS[this.bassIndex % BASS_CHORDS.length];
        const bOsc = ctx.createOscillator();
        const bGain = ctx.createGain();
        bOsc.type = "sine";
        bOsc.frequency.setValueAtTime(bFreq, now);
        bGain.gain.setValueAtTime(0.001, now);
        bGain.gain.linearRampToValueAtTime(0.04, now + 0.08);
        bGain.gain.exponentialRampToValueAtTime(0.0008, now + 1.5);
        bOsc.connect(bGain);
        bGain.connect(ctx.destination);
        bOsc.start(now);
        bOsc.stop(now + 1.55);
        this.bassIndex++;
      }

      this.noteIndex = (this.noteIndex + 1) % MELODY.length;
      this.musicTimer = setTimeout(() => this.scheduleNextNote(), dur * 1000);
    }

    playClick() {
      const ctx = this.unlock();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.06);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    }

    playChime() {
      const ctx = this.unlock();
      if (!ctx) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const now = ctx.currentTime + i * 0.07;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.1, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.6);
      });
    }

    playPop() {
      const ctx = this.unlock();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(860, now + 0.055);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    }

    playBop() {
      const ctx = this.unlock();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.08);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    }

    playFirework() {
      const ctx = this.unlock();
      if (!ctx) return;
      const now = ctx.currentTime;
      const bufferSize = ctx.sampleRate * 0.28;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(900 + Math.random() * 600, now);
      filter.Q.setValueAtTime(0.8, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
    }
  }

  window.SoundFX = new SoundEngine();
})();
