import { TtsSession } from 'https://esm.sh/@mintplex-labs/piper-tts-web@1.0.5?deps=onnxruntime-web@1.18.0';

const voiceId = 'vi_VN-vais1000-medium';
let voice;
let pending = Promise.resolve();

self.addEventListener('message', ({ data: { id, text } }) => {
  pending = pending.then(async () => {
    try {
      voice ??= await TtsSession.create({
        voiceId,
        progress: ({ url }) => {
          if (url.startsWith('https:')) self.postMessage({ id, downloading: true });
        },
        wasmPaths: {
          onnxWasm: 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/',
          piperData: 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize.data',
          piperWasm: 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize.wasm',
        },
      });
      const wav = await (await voice.predict(text)).arrayBuffer();
      self.postMessage({ id, wav }, [wav]);
    } catch (error) {
      voice = undefined;
      self.postMessage({ id, error: error.message || 'Voice synthesis failed' });
    }
  });
});
