import { useCallback, useEffect, useRef, useState } from 'react';

interface Mic {
  stream: MediaStream;
  ctx: AudioContext;
  source: MediaStreamAudioSourceNode;
  analyser: AnalyserNode;
  samples: Float32Array<ArrayBuffer>;
}

const ASKING = 'Разреши браузеру доступ к микрофону, иначе твой крик никто не увидит.';
const INSECURE = 'Браузер даёт микрофон только по HTTPS или на localhost. Открой игру по https-ссылке.';
const ERRORS: Record<string, string> = {
  NotAllowedError: 'Доступ к микрофону запрещён. Разреши его в настройках сайта и нажми кнопку ещё раз.',
  NotFoundError: 'Микрофон не найден. Подключи его и нажми кнопку ещё раз.',
};
const UNKNOWN = 'Микрофон не включился. Нажми кнопку ещё раз.';

async function openMic(): Promise<Mic> {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
  });
  const ctx = new AudioContext();
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 4096;
  const source = ctx.createMediaStreamSource(stream);
  source.connect(analyser);
  return { stream, ctx, source, analyser, samples: new Float32Array(analyser.fftSize) };
}

function closeMic({ stream, ctx }: Mic) {
  for (const track of stream.getTracks()) track.stop();
  ctx.onstatechange = null;
  void ctx.close();
}

export function useMic() {
  const mic = useRef<Mic | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<'asking' | 'off' | 'on'>('asking');
  const [hint, setHint] = useState(ASKING);

  useEffect(() => {
    let cancelled = false;

    const start = async () => {
      if (!window.isSecureContext) {
        setHint(INSECURE);
        setStatus('off');
        return;
      }
      try {
        const opened = await openMic();
        if (cancelled) return closeMic(opened);
        const sync = () => setStatus(opened.ctx.state === 'running' ? 'on' : 'off');
        mic.current = opened;
        opened.ctx.onstatechange = sync;
        for (const track of opened.stream.getTracks()) {
          track.onended = () => {
            closeMic(opened);
            mic.current = null;
            setStatus('off');
          };
        }
        setHint('');
        sync();
      } catch (error) {
        if (cancelled) return;
        setHint(ERRORS[error instanceof DOMException ? error.name : ''] ?? UNKNOWN);
        setStatus('off');
      }
    };

    const resume = () => void mic.current?.ctx.resume();
    document.addEventListener('pointerdown', resume);
    void start();

    return () => {
      cancelled = true;
      document.removeEventListener('pointerdown', resume);
      if (mic.current) closeMic(mic.current);
      mic.current = null;
    };
  }, [attempt]);

  const enable = () => {
    if (mic.current) return void mic.current.ctx.resume();
    setHint(ASKING);
    setStatus('asking');
    setAttempt(attempt + 1);
  };

  const readDb = useCallback(() => {
    if (mic.current?.ctx.state !== 'running') return -Infinity;
    const { analyser, samples } = mic.current;
    analyser.getFloatTimeDomainData(samples);
    let sum = 0;
    for (const sample of samples) sum += sample * sample;
    return 10 * Math.log10(sum / samples.length);
  }, []);

  return { status, hint, enable, readDb };
}
