export function initTiltCards() {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionPreference.matches) {
        return () => {};
    }

    const controller = new AbortController();
    const pendingFrames = new Map();
    const cards = document.querySelectorAll(".skill-card");

    cards.forEach(card => {
        let bounds;
        let pointer;

        card.addEventListener("pointerenter", () => {
            bounds = card.getBoundingClientRect();
        }, { signal: controller.signal });

        card.addEventListener("pointermove", event => {
            if (!bounds) bounds = card.getBoundingClientRect();
            pointer = { x: event.clientX, y: event.clientY };
            if (pendingFrames.has(card)) return;

            const frame = requestAnimationFrame(() => {
                pendingFrames.delete(card);
                if (!bounds || !pointer) return;

                const rotateY = ((pointer.x - bounds.left) / bounds.width - 0.5) * 20;
                const rotateX = ((pointer.y - bounds.top) / bounds.height - 0.5) * -20;
                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-12px)`;
            });
            pendingFrames.set(card, frame);
        }, { passive: true, signal: controller.signal });

        card.addEventListener("pointerleave", () => {
            const frame = pendingFrames.get(card);
            if (frame) cancelAnimationFrame(frame);
            pendingFrames.delete(card);
            bounds = undefined;
            pointer = undefined;
            card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)";
        }, { signal: controller.signal });
    });

    const cleanup = () => {
        controller.abort();
        pendingFrames.forEach(frame => cancelAnimationFrame(frame));
        pendingFrames.clear();
    };
    motionPreference.addEventListener("change", event => {
        if (event.matches) cleanup();
    }, { signal: controller.signal });
    return cleanup;
}
