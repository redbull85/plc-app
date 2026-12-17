(function () {
  let context;
  let worker;
  let requestId = 0;

  function requestAudio(text, onDownload) {
    worker ??= new Worker('/local-speech-worker.mjs', { type: 'module' });
    const target = worker;
    const id = ++requestId;
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        target.terminate();
        if (worker === target) worker = undefined;
        fail(new Error('Voice preparation timed out'));
      }, 120000);

      function cleanup() {
        clearTimeout(timeout);
        target.removeEventListener('message', receive);
        target.removeEventListener('error', workerFailed);
      }

      function fail(error) {
        cleanup();
        reject(error);
      }

      function workerFailed(error) {
        target.terminate();
        if (worker === target) worker = undefined;
        fail(error);
      }

      function receive({ data }) {
        if (data.id !== id) return;
        if (data.downloading) {
          onDownload();
          return;
        }
        if (data.error) {
          fail(new Error(data.error));
          return;
        }
        cleanup();
        resolve(data.wav);
      }

      target.addEventListener('message', receive);
      target.addEventListener('error', workerFailed);
      target.postMessage({ id, text });
    });
  }

  function* speechChunks(text) {
    let remaining = text.trim();
    while (remaining.length > 360) {
      const head = remaining.slice(0, 360);
      const sentence = [...head.matchAll(/[.!?…](?=\s)/g)].at(-1);
      const sentenceEnd = sentence ? sentence.index + 1 : 0;
      const breakAt = sentenceEnd >= 120 ? sentenceEnd : head.search(/\s+\S*$/);
      const end = breakAt > 0 ? breakAt : head.length;
      yield remaining.slice(0, end).trim();
      remaining = remaining.slice(end).trimStart();
    }
    if (remaining) yield remaining;
  }

  function start(text, { onState, onStatus, onError }) {
    if (!window.AudioContext || !window.Worker) {
      onError('Trình duyệt này chưa chạy được bộ giọng đọc. Bố Mẹ thử mở bằng Chrome nhé.');
      return null;
    }

    context ??= new AudioContext();
    const resume = context.resume();
    const chunks = speechChunks(text);
    let active = true;
    let paused = false;
    let source;
    onState('playing');
    onStatus('Đang chuẩn bị giọng đọc…');

    function stop() {
      if (!active) return;
      active = false;
      source?.stop();
      onState('idle');
      onStatus('');
    }

    function prepareNext() {
      const chunk = chunks.next();
      if (chunk.done) return null;
      return requestAudio(chunk.value, () => {
        if (active && !source) onStatus('Đang tải bộ giọng tiếng Việt lần đầu…');
      }).then(wav => context.decodeAudioData(wav))
        .then(buffer => ({ buffer }), error => ({ error }));
    }

    async function play() {
      try {
        await resume;
        let next = active ? prepareNext() : null;
        while (next && active) {
          const { buffer, error } = await next;
          if (!active) return;
          if (error) throw error;

          source = context.createBufferSource();
          source.buffer = buffer;
          source.connect(context.destination);
          const finished = new Promise(resolve => source.addEventListener('ended', resolve, { once: true }));
          onStatus('');
          source.start();
          next = prepareNext();
          await finished;
          source.disconnect();
          source = undefined;
          if (next && active) onStatus('Đang chuẩn bị đoạn tiếp theo…');
        }
        stop();
      } catch (error) {
        if (!active) return;
        stop();
        console.warn('Local speech failed:', error.message || error.type);
        onError('Chưa tải hoặc phát được giọng tiếng Việt. Bố Mẹ kiểm tra mạng rồi bấm Đọc để thử lại nhé.');
      }
    }

    play();

    return {
      stop,
      togglePause() {
        if (!active) return;
        paused = !paused;
        const change = paused ? context.suspend() : context.resume();
        change.catch(() => {
          if (!active) return;
          stop();
          onError('Chưa phát được. Bố Mẹ bấm Đọc để thử lại nhé.');
        });
        onState(paused ? 'paused' : 'playing');
      },
    };
  }

  window.plcLocalSpeech = { start };
})();
