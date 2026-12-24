const maxWaitMs = 6000;
const maxRecoveryMs = 3 * maxWaitMs;

export function shuffleClips(
  clips: readonly string[],
  previousFirst: string | null,
  random = Math.random,
) {
  const order = [...clips];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  // Pick a different opener without excluding the previous one from this lap.
  if (order.length > 1 && order[0] === previousFirst) {
    const j = 1 + Math.floor(random() * (order.length - 1));
    [order[0], order[j]] = [order[j], order[0]];
  }
  return order;
}

/** Keep the previous frame visible until a new clip actually starts. */
export function startClipSequence(
  videos: HTMLVideoElement[],
  onActive: (index: number | null) => void,
) {
  let stop: () => void;
  let recoveryTimeout: ReturnType<typeof setTimeout> | undefined;

  function clearRecovery() {
    clearTimeout(recoveryTimeout);
    recoveryTimeout = undefined;
  }

  function fallback() {
    clearRecovery();
    stop();
    onActive(null);
  }

  function play(index: number, skipped: number, retry = false) {
    const video = videos[index];
    const next = (index + 1) % videos.length;
    const attempt = new AbortController();
    const { signal } = attempt;
    let timeout: ReturnType<typeof setTimeout>;

    function detach() {
      attempt.abort();
      clearTimeout(timeout);
    }
    stop = () => {
      detach();
      video.pause();
    };

    function fail(reason?: unknown) {
      // A single failure can emit both an error event and a rejected play().
      if (signal.aborted) return;
      const autoplayBlocked =
        reason instanceof DOMException && reason.name === "NotAllowedError";
      if (autoplayBlocked || (retry && skipped + 1 >= videos.length)) return fallback();
      stop();
      if (retry) play(next, skipped + 1);
      else play(index, skipped, true);
    }

    function watchLoading() {
      // Waiting events can extend an attempt, but not the total time without playback.
      recoveryTimeout ??= setTimeout(fallback, maxRecoveryMs);
      clearTimeout(timeout);
      timeout = setTimeout(fail, maxWaitMs);
    }

    function onPlaying() {
      clearTimeout(timeout);
      clearRecovery();
    }

    video.addEventListener("error", fail, { signal });
    video.addEventListener("waiting", watchLoading, { signal });
    video.addEventListener("playing", onPlaying, { signal });
    video.addEventListener(
      "ended",
      () => {
        detach();
        play(next, 0);
      },
      { signal },
    );

    if (retry) video.load();
    else if (video.error) return fail();
    if (video.currentTime !== 0) video.currentTime = 0;
    watchLoading();
    video.play().then(() => {
      if (signal.aborted) return;
      onPlaying();
      onActive(index);
    }, fail);
  }

  play(0, 0);
  return () => {
    clearRecovery();
    stop();
  };
}
