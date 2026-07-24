import { gsap } from "gsap";

export function initAnimations() {

    gsap.from(".navbar",{
        y:-80,
        opacity:0,
        duration:1,
        ease:"power3.out"
    });

    gsap.from(".hero-tag",{
        y:30,
        opacity:0,
        duration:1,
        delay:.2
    });

    gsap.from(".hero-title",{
        y:60,
        opacity:0,
        duration:1,
        delay:.4,
        ease:"power4.out"
    });

    gsap.from(".hero-subtitle",{
        y:40,
        opacity:0,
        duration:1,
        delay:.6
    });

    gsap.from(".hero-description",{
        y:40,
        opacity:0,
        duration:1,
        delay:.8
    });

    gsap.from(".hero-buttons",{
        y:40,
        opacity:0,
        duration:1,
        delay:1
    });

}