(function () {
  const synth = window.speechSynthesis;
  const segmenter = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('vi', { granularity: 'sentence' })
    : null;

  function speechParts(text) {
    const parts = [];
    const paragraphs = text.split(/\n\s*\n/);
    for (const paragraph of paragraphs) {
      const sentences = segmenter
        ? Array.from(segmenter.segment(paragraph), part => part.segment)
        : paragraph.match(/[^.!?…]+[.!?…]*|[.!?…]+/g) || [];
      const start = parts.length;
      for (const sentence of sentences) {
        let rest = sentence.trim();
        while (rest.length > 180) {
          const phrase = rest.slice(0, 180);
          const punctuation = Math.max(phrase.lastIndexOf(','), phrase.lastIndexOf(';'), phrase.lastIndexOf(':'));
          const cut = punctuation >= 70 ? punctuation + 1 : phrase.lastIndexOf(' ') + 1;
          const limit = cut || 180;
          parts.push({ text: rest.slice(0, limit).trim(), pause: 120 });
          rest = rest.slice(limit).trim();
        }
        if (rest) parts.push({ text: rest, pause: 260 });
      }
      if (parts.length > start) parts.at(-1).pause = 650;
    }
    return parts;
  }

  let current = null;
  function stop() {
    const session = current;
    current = null;
    if (!session) return;
    clearTimeout(session.timer);
    session.cancelVoiceWait?.();
    synth.cancel();
    session.onState('idle');
  }

  function start({ reader = false, onState = () => {}, onError = () => {} } = {}) {
    stop();
    if (!synth || !window.SpeechSynthesisUtterance) {
      onError('Trình duyệt này chưa hỗ trợ đọc thành tiếng. Bố thử mở bằng Chrome nhé.');
      return null;
    }
    const session = { onState, items: [], index: 0, utterance: null, timer: null, paused: false, closed: false };
    let voice;
    let voiceListReady = false;
    current = session;
    onState('playing');

    const voiceHelp = 'Chưa có giọng đọc tiếng Việt. Trên máy Samsung, mở Cài đặt → Quản lý chung → Chuyển văn bản thành giọng nói. Chọn bộ máy Google và cài giọng tiếng Việt, rồi mở lại app.';

    function waitForVoice() {
      const checkVoices = (timedOut = false) => {
        const voices = synth.getVoices();
        voice = voices.find(candidate => /^vi(?:[-_]|$)/i.test(candidate.lang));
        if (!voice && !timedOut) return;
        session.cancelVoiceWait?.();
        if (current !== session) return;
        if (!voice && voices.length) {
          stop();
          onError(voiceHelp);
          return;
        }
        voiceListReady = true;
        next();
      };
      const onVoicesChanged = () => checkVoices();
      const timeout = setTimeout(() => checkVoices(true), 1500);
      session.cancelVoiceWait = () => {
        clearTimeout(timeout);
        synth.removeEventListener('voiceschanged', onVoicesChanged);
        session.cancelVoiceWait = null;
      };
      synth.addEventListener('voiceschanged', onVoicesChanged);
      checkVoices();
    }

    function next() {
      if (current !== session || session.paused || session.utterance || session.timer) return;
      const part = session.items[session.index];
      if (!part) {
        if (session.closed) {
          current = null;
          onState('idle');
        }
        return;
      }

      if (!voiceListReady) {
        if (!session.cancelVoiceWait) waitForVoice();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(part.text);
      utterance.lang = 'vi-VN';
      if (voice) utterance.voice = voice;
      utterance.rate = reader ? 0.78 : 0.88;
      session.utterance = utterance;
      utterance.onend = () => {
        if (current !== session || session.utterance !== utterance) return;
        session.utterance = null;
        session.index++;
        if (session.index > 40) {
          session.items.splice(0, session.index);
          session.index = 0;
        }
        session.timer = setTimeout(() => {
          session.timer = null;
          next();
        }, part.pause);
      };
      utterance.onerror = event => {
        if (current !== session || session.utterance !== utterance) return;
        stop();
        onError(['language-unavailable', 'voice-unavailable'].includes(event.error)
          ? voiceHelp
          : 'Chưa đọc được. Bố Mẹ bấm Đọc hoặc Nghe lại để thử lại nhé.');
      };
      synth.speak(utterance);
    }

    return {
      append(text) {
        if (current !== session) return;
        // Only segment the portion that arrived, then keep the current position.
        for (const part of speechParts(text)) session.items.push(part);
        next();
      },
      finish() {
        session.closed = true;
        next();
      },
      togglePause() {
        if (current !== session) return;
        session.paused = !session.paused;
        if (session.paused) {
          clearTimeout(session.timer);
          session.timer = null;
          session.utterance = null;
          // On Android cancel works where SpeechSynthesis.pause can be ignored.
          synth.cancel();
          onState('paused');
        } else {
          onState('playing');
          next();
        }
      },
    };
  }

  const isAvailable = () => Boolean(synth && window.SpeechSynthesisUtterance);
  window.plcSpeech = { start, stop, isAvailable };
  synth?.getVoices();
})();
