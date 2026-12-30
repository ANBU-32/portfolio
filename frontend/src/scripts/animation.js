import { gsap } from "gsap";

let activeCleanup;

export function initAnimations() {
    activeCleanup?.();

    const scope = document.querySelector("#app") || document;
    let media;
    const context = gsap.context(() => {
        media = gsap.matchMedia();
        media.add("(prefers-reduced-motion: no-preference)", () => {
            gsap.from(".navbar", {
                y: -80,
                opacity: 0,
                duration: 1,
                ease: "power3.out"
            });
            gsap.from(".hero-tag", { y: 30, opacity: 0, duration: 1, delay: 0.2 });
            gsap.from(".hero-title", {
                y: 60,
                opacity: 0,
                duration: 1,
                delay: 0.4,
                ease: "power4.out"
            });
            gsap.from(".hero-subtitle", { y: 40, opacity: 0, duration: 1, delay: 0.6 });
            gsap.from(".hero-description", { y: 40, opacity: 0, duration: 1, delay: 0.8 });
            gsap.from(".hero-buttons", { y: 40, opacity: 0, duration: 1, delay: 1 });
        }, scope);
    }, scope);
    const cleanup = () => {
        media.revert();
        context.revert();
        activeCleanup = undefined;
    };
    activeCleanup = cleanup;
    return cleanup;
}
