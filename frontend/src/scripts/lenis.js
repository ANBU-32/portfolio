import { startVisibilityFrameLoop } from "./visibilityFrameLoop.js";

let activeCleanup;

export async function initLenis() {
    if (activeCleanup) {
        return activeCleanup;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return () => {};
    }

    const { default: Lenis } = await import("lenis");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return () => {};
    }

    const lenis = new Lenis({
        duration: 1.2,
        smoothWheel: true,
        touchMultiplier: 2
    });
    const controller = new AbortController();
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stopped = false;

    const stopFrameLoop = startVisibilityFrameLoop(time => lenis.raf(time), {
        onPause: () => lenis.stop(),
        onResume: () => lenis.start()
    });
    motionPreference.addEventListener("change", event => {
        if (event.matches) cleanup();
    }, { signal: controller.signal });

    const cleanup = () => {
        if (stopped) return;
        stopped = true;
        controller.abort();
        stopFrameLoop();
        lenis.destroy();
        activeCleanup = undefined;
    };

    activeCleanup = cleanup;
    return cleanup;
}
