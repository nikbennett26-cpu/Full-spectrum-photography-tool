// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 Phil Warren
//
// A decode owns its worker. Terminate on success, failure, timeout or
// supersession so the large LibRaw WASM heap is reclaimed on every path.
export function demosaicRawInWorker(bytes, qual = 'amaze', opts = {}, { signal, timeoutMs = 120000 } = {}) {
  const abortError = () => new DOMException('RAW decode superseded', 'AbortError');
  if (signal?.aborted) return Promise.reject(abortError());
  const buf = bytes instanceof Uint8Array ? bytes.buffer : bytes;
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./libraw-gpl3.worker.mjs', import.meta.url), { type: 'module' });
    let done = false, timer;
    const finish = (error, result) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
      worker.onmessage = worker.onmessageerror = worker.onerror = null;
      worker.terminate();
      if (error) reject(error); else resolve(result);
    };
    const onAbort = () => finish(abortError());
    signal?.addEventListener('abort', onAbort, { once: true });
    if (signal?.aborted) { onAbort(); return; }
    timer = setTimeout(() => finish(new Error('RAW decoding timed out')), timeoutMs);
    worker.onmessage = ({ data }) => {
      if (data?.id !== 1) return;
      const { ok, meta, R, G, B, error } = data;
      if (ok) finish(null, { ...meta, R, G, B });
      else finish(new Error(error || 'demosaic failed'));
    };
    worker.onmessageerror = () => finish(new Error('RAW decoder returned unreadable data'));
    worker.onerror = e => finish(new Error(e?.message || 'RAW decoder worker crashed'));
    try { worker.postMessage({ id: 1, bytes: buf, qual, opts }, [buf]); }
    catch (e) { finish(e); }
  });
}
