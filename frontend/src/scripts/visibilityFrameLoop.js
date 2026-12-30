export function startVisibilityFrameLoop(
    step,
    {
        target = document,
        requestFrame = callback => requestAnimationFrame(callback),
        cancelFrame = frameId => cancelAnimationFrame(frameId),
        onPause = () => {},
        onResume = () => {}
    } = {}
) {
    let frameId = 0;
    let stopped = false;

    const tick = time => {
        frameId = 0;
        if (stopped || target.hidden) return;
        step(time);
        schedule();
    };

    const schedule = () => {
        if (!stopped && !target.hidden && !frameId) {
            frameId = requestFrame(tick);
        }
    };

    const handleVisibilityChange = () => {
        if (target.hidden) {
            if (frameId) cancelFrame(frameId);
            frameId = 0;
            onPause();
            return;
        }
        onResume();
        schedule();
    };

    target.addEventListener("visibilitychange", handleVisibilityChange);
    schedule();

    return () => {
        if (stopped) return;
        stopped = true;
        target.removeEventListener("visibilitychange", handleVisibilityChange);
        if (frameId) cancelFrame(frameId);
        frameId = 0;
    };
}
