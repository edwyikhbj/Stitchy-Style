import React, { useEffect, useRef, useState } from 'react';
import {
  Maximize2,
  Minus,
  Music,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface SynthTrack {
  id: string;
  title: string;
  artist: string;
  bpm: number;
  durationSec: number;
  chords: number[][];
  bassline: number[];
  waveform: OscillatorType;
}

const PLAYLIST: SynthTrack[] = [
  {
    id: 't1',
    title: 'Midnight Stitch',
    artist: 'Atelier Tape 01',
    bpm: 92,
    durationSec: 150,
    chords: [
      [220.0, 261.63, 329.63, 392.0], // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 349.23], // G6
      [164.81, 196.0, 246.94, 293.66], // Em7
    ],
    bassline: [110.0, 110.0, 87.31, 87.31, 98.0, 98.0, 82.41, 98.0],
    waveform: 'triangle',
  },
  {
    id: 't2',
    title: 'Neon Denim',
    artist: 'Atelier Tape 02',
    bpm: 106,
    durationSec: 168,
    chords: [
      [196.0, 233.08, 293.66, 349.23], // Gm7
      [155.56, 196.0, 233.08, 293.66], // Ebmaj7
      [174.61, 207.65, 261.63, 311.13], // Fm7
      [146.83, 174.61, 220.0, 261.63], // Dm7
    ],
    bassline: [98.0, 98.0, 77.78, 77.78, 87.31, 87.31, 73.42, 87.31],
    waveform: 'sawtooth',
  },
  {
    id: 't3',
    title: 'Lo-Fi Loom',
    artist: 'Atelier Tape 03',
    bpm: 84,
    durationSec: 144,
    chords: [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0], // Am7
      [146.83, 174.61, 220.0, 261.63], // Dm7
      [196.0, 246.94, 293.66, 349.23], // G7
    ],
    bassline: [130.81, 130.81, 110.0, 110.0, 73.42, 73.42, 98.0, 98.0],
    waveform: 'sine',
  },
];

function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function AtelierSongPlayer() {
  const [trackIndex, setTrackIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.45);
  const [elapsed, setElapsed] = useState<number>(0);
  const [customAudio, setCustomAudio] = useState<{ title: string; url: string; duration: number } | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const stepRef = useRef<number>(0);
  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const customInputRef = useRef<HTMLInputElement | null>(null);

  const currentTrack = PLAYLIST[trackIndex];
  const activeDuration = customAudio ? customAudio.duration || 120 : currentTrack.durationSec;
  const activeTitle = customAudio ? customAudio.title : currentTrack.title;
  const activeSubtitle = customAudio ? 'Custom Track' : `${currentTrack.artist} · ${currentTrack.bpm} BPM`;

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
      }
      if (customAudio?.url) {
        URL.revokeObjectURL(customAudio.url);
      }
    };
  }, [customAudio]);

  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setTargetAtTime(
        isMuted ? 0 : volume * 0.28,
        audioCtxRef.current.currentTime,
        0.04
      );
    }
    if (htmlAudioRef.current) {
      htmlAudioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const ensureAudioGraph = () => {
    if (!audioCtxRef.current) {
      const AudioContextCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioContextCtor();
      const master = ctx.createGain();
      master.gain.value = isMuted ? 0 : volume * 0.28;
      master.connect(ctx.destination);
      audioCtxRef.current = ctx;
      masterGainRef.current = master;
    }
    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume();
    }
  };

  useEffect(() => {
    if (customAudio) {
      const el = htmlAudioRef.current;
      if (!el) return;
      if (isPlaying) {
        void el.play().catch(() => setIsPlaying(false));
      } else {
        el.pause();
      }
      return;
    }

    if (!isPlaying) return;

    ensureAudioGraph();
    const stepMs = (60 / currentTrack.bpm / 2) * 1000;

    const triggerStep = () => {
      const ctx = audioCtxRef.current;
      const master = masterGainRef.current;
      if (!ctx || !master) return;

      const now = ctx.currentTime;
      const step = stepRef.current;
      const chordIdx = Math.floor(step / 8) % currentTrack.chords.length;
      const bassIdx = step % currentTrack.bassline.length;

      // Soft chord pad on bar downbeat and half-bar
      if (step % 4 === 0) {
        const chord = currentTrack.chords[chordIdx];
        chord.forEach((freq) => {
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();

          osc.type = currentTrack.waveform;
          osc.frequency.setValueAtTime(freq, now);

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(1100, now);

          gain.gain.setValueAtTime(0.001, now);
          gain.gain.exponentialRampToValueAtTime(0.08, now + 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, now + (stepMs * 4) / 1000);

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(master);

          osc.start(now);
          osc.stop(now + (stepMs * 4) / 1000 + 0.05);
        });
      }

      // Warm sub bass pulse on eighth steps
      if (step % 2 === 0) {
        const bassOsc = ctx.createOscillator();
        const bassGain = ctx.createGain();
        bassOsc.type = 'triangle';
        bassOsc.frequency.setValueAtTime(currentTrack.bassline[bassIdx], now);

        bassGain.gain.setValueAtTime(0.001, now);
        bassGain.gain.exponentialRampToValueAtTime(0.22, now + 0.02);
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + (stepMs * 1.8) / 1000);

        bassOsc.connect(bassGain);
        bassGain.connect(master);
        bassOsc.start(now);
        bassOsc.stop(now + (stepMs * 1.9) / 1000);
      }

      // Soft lo-fi kick on beats 0 and 4
      if (step % 4 === 0) {
        const kickOsc = ctx.createOscillator();
        const kickGain = ctx.createGain();
        kickOsc.type = 'sine';
        kickOsc.frequency.setValueAtTime(125, now);
        kickOsc.frequency.exponentialRampToValueAtTime(42, now + 0.12);

        kickGain.gain.setValueAtTime(0.32, now);
        kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

        kickOsc.connect(kickGain);
        kickGain.connect(master);
        kickOsc.start(now);
        kickOsc.stop(now + 0.18);
      }

      stepRef.current = step + 1;
    };

    triggerStep();
    const synthTimer = window.setInterval(triggerStep, stepMs);
    const clockTimer = window.setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= currentTrack.durationSec) {
          stepRef.current = 0;
          setTrackIndex((idx) => (idx + 1) % PLAYLIST.length);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(synthTimer);
      window.clearInterval(clockTimer);
    };
  }, [isPlaying, trackIndex, customAudio, currentTrack]);

  const togglePlay = () => {
    if (!customAudio) {
      ensureAudioGraph();
    }
    setIsPlaying((prev) => !prev);
  };

  const switchTrack = (direction: -1 | 1) => {
    if (customAudio) {
      URL.revokeObjectURL(customAudio.url);
      setCustomAudio(null);
    }
    stepRef.current = 0;
    setElapsed(0);
    setTrackIndex((prev) => (prev + direction + PLAYLIST.length) % PLAYLIST.length);
  };

  const handleUploadTrack = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (customAudio?.url) {
      URL.revokeObjectURL(customAudio.url);
    }
    const url = URL.createObjectURL(file);
    const cleanName = file.name.replace(/\.[^/.]+$/, '');
    setCustomAudio({ title: cleanName, url, duration: 120 });
    setElapsed(0);
    setIsPlaying(true);
  };

  const progressPct = Math.min(100, (elapsed / Math.max(1, activeDuration)) * 100);

  if (isMinimized) {
    return (
      <aside
        aria-label="Atelier Song Player"
        className="fixed bottom-4 right-4 z-50 bg-[#060806] border border-[#39FF14]/70 neon-green-border rounded-[2px] px-3 py-2 flex items-center gap-3 max-w-[calc(100vw-2rem)]"
      >
        {customAudio && (
          <audio
            ref={htmlAudioRef}
            src={customAudio.url}
            onLoadedMetadata={(ev) => {
              const dur = ev.currentTarget.duration;
              if (Number.isFinite(dur) && dur > 0) {
                setCustomAudio((prev) => (prev ? { ...prev, duration: Math.round(dur) } : prev));
              }
            }}
            onTimeUpdate={(ev) => setElapsed(Math.floor(ev.currentTarget.currentTime))}
            onEnded={() => setIsPlaying(false)}
          />
        )}
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause music' : 'Play music'}
          className="w-7 h-7 flex items-center justify-center bg-[#39FF14] text-[#060806] neon-green-btn rounded-[2px] hover:bg-[#62FF45] transition-all shrink-0 cursor-pointer"
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" aria-hidden="true" /> : <Play className="w-3.5 h-3.5" aria-hidden="true" />}
        </button>
        <div className="min-w-0 max-w-[140px]">
          <p className="text-xs font-medium text-[#F2F7F2] truncate">{activeTitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setIsMinimized(false)}
          aria-label="Expand song player"
          className="p-1 text-[#8B9B8B] hover:text-[#39FF14] transition-colors shrink-0 cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </aside>
    );
  }

  return (
    <aside
      aria-label="Atelier Song Player"
      className="fixed bottom-4 right-4 z-50 w-[300px] max-w-[calc(100vw-2rem)] bg-[#060806] border border-[#39FF14]/70 neon-green-border rounded-[2px] p-3.5 space-y-3"
    >
      <input
        ref={customInputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={handleUploadTrack}
      />

      {customAudio && (
        <audio
          ref={htmlAudioRef}
          src={customAudio.url}
          onLoadedMetadata={(ev) => {
            const dur = ev.currentTarget.duration;
            if (Number.isFinite(dur) && dur > 0) {
              setCustomAudio((prev) => (prev ? { ...prev, duration: Math.round(dur) } : prev));
            }
          }}
          onTimeUpdate={(ev) => setElapsed(Math.floor(ev.currentTarget.currentTime))}
          onEnded={() => setIsPlaying(false)}
        />
      )}

      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 flex items-center justify-center bg-[#0C100C] border border-[#39FF14]/50 rounded-[2px] text-[#39FF14] shrink-0">
            <Music className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#F2F7F2] truncate">{activeTitle}</p>
            <p className="font-mono text-[11px] text-[#39FF14] neon-green-text truncate">{activeSubtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => customInputRef.current?.click()}
            title="Load local audio file"
            aria-label="Load local audio file"
            className="p-1.5 text-[#8B9B8B] hover:text-[#39FF14] transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setIsMinimized(true)}
            aria-label="Minimize song player"
            className="p-1.5 text-[#8B9B8B] hover:text-[#39FF14] transition-colors cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="space-y-1">
        <div className="w-full h-1 bg-[#1A241A] rounded-[1px] overflow-hidden">
          <div
            className="h-full bg-[#39FF14] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="flex justify-between font-mono text-[10px] text-[#8B9B8B] tabular-nums">
          <span>{formatTime(elapsed)}</span>
          <span>{formatTime(activeDuration)}</span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => switchTrack(-1)}
            aria-label="Previous track"
            className="p-1.5 text-[#C4D0C4] hover:text-[#39FF14] transition-colors cursor-pointer"
          >
            <SkipBack className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="w-8 h-8 flex items-center justify-center bg-[#39FF14] text-[#060806] neon-green-btn rounded-[2px] hover:bg-[#62FF45] transition-all cursor-pointer"
          >
            {isPlaying ? <Pause className="w-4 h-4" aria-hidden="true" /> : <Play className="w-4 h-4" aria-hidden="true" />}
          </button>
          <button
            type="button"
            onClick={() => switchTrack(1)}
            aria-label="Next track"
            className="p-1.5 text-[#C4D0C4] hover:text-[#39FF14] transition-colors cursor-pointer"
          >
            <SkipForward className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsMuted((m) => !m)}
            aria-label={isMuted ? 'Unmute' : 'Mute'}
            className="p-1 text-[#8B9B8B] hover:text-[#39FF14] transition-colors cursor-pointer"
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={isMuted ? 0 : volume}
            aria-label="Volume"
            onChange={(e) => {
              const nextVol = Number(e.target.value);
              setVolume(nextVol);
              if (nextVol > 0 && isMuted) setIsMuted(false);
            }}
            className="w-16 accent-[#39FF14] cursor-pointer"
          />
        </div>
      </div>
    </aside>
  );
}
