import {
    BufferAttribute,
    BufferGeometry,
    PerspectiveCamera,
    Points,
    PointsMaterial,
    Scene,
    WebGLRenderer
} from "three";
import { startVisibilityFrameLoop } from "./visibilityFrameLoop.js";

let activeCleanup;

export async function initParticles() {
    if (activeCleanup) {
        return activeCleanup;
    }

    if (
        document.hidden ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
        return () => {};
    }

    if (document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return () => {};
    }

    const scene = new Scene();
    const camera = new PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );

    let renderer;
    try {
        renderer = new WebGLRenderer({
            alpha: true,
            antialias: false,
            powerPreference: "low-power"
        });
    } catch {
        return () => {};
    }

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    const canvas = renderer.domElement;
    Object.assign(canvas.style, {
        position: "fixed",
        top: "0",
        left: "0",
        width: "100%",
        height: "100%",
        zIndex: "-2",
        pointerEvents: "none"
    });
    document.body.appendChild(canvas);

    const geometry = new BufferGeometry();
    const count = window.innerWidth < 768 ? 900 : 1500;
    const positions = new Float32Array(count * 3);
    for (let index = 0; index < positions.length; index += 1) {
        positions[index] = (Math.random() - 0.5) * 60;
    }
    geometry.setAttribute("position", new BufferAttribute(positions, 3));

    const material = new PointsMaterial({ color: 0x6c63ff, size: 0.03 });
    const particles = new Points(geometry, material);
    scene.add(particles);
    camera.position.z = 12;

    const controller = new AbortController();
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let resizeFrameId = 0;
    let stopped = false;

    const stopFrameLoop = startVisibilityFrameLoop(() => {
        if (stopped) return;
        particles.rotation.y += 0.0006;
        particles.rotation.x += 0.0003;
        renderer.render(scene, camera);
    });

    window.addEventListener("resize", () => {
        if (resizeFrameId) return;
        resizeFrameId = requestAnimationFrame(() => {
            resizeFrameId = 0;
            if (stopped) return;
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }, { passive: true, signal: controller.signal });
    motionPreference.addEventListener("change", event => {
        if (event.matches) cleanup();
    }, { signal: controller.signal });

    const cleanup = () => {
        if (stopped) return;
        stopped = true;
        controller.abort();
        stopFrameLoop();
        cancelAnimationFrame(resizeFrameId);
        geometry.dispose();
        material.dispose();
        renderer.dispose();
        canvas.remove();
        activeCleanup = undefined;
    };

    activeCleanup = cleanup;
    return cleanup;
}
