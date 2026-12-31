document.addEventListener("DOMContentLoaded", () => {

    const section = document.getElementById("education");

    if (!section) return;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    // Smooth Scroll Reveal
    const revealObserver = new IntersectionObserver(
        (entries, observer) => {

            entries.forEach((entry) => {

                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);
                }

            });

        },
        {
            threshold: 0.12,
            rootMargin: "0px 0px -40px 0px"
        }
    );

    section.querySelectorAll(".education-reveal").forEach((el, index) => {

        el.style.setProperty(
            "--reveal-delay",
            `${Math.min(index * 150, 750)}ms`
        );

        revealObserver.observe(el);

    });

    // Optional Mouse Glow
    section.addEventListener("pointermove", (event) => {

        if (reducedMotion.matches) return;

        const rect = section.getBoundingClientRect();

        section.style.setProperty(
            "--education-mouse-x",
            `${event.clientX - rect.left}px`
        );

        section.style.setProperty(
            "--education-mouse-y",
            `${event.clientY - rect.top}px`
        );

    });

});