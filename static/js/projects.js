document.addEventListener("DOMContentLoaded", () => {

    const section = document.getElementById("projects");

    if (!section) return;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    // Mouse Spotlight
    section.addEventListener("pointermove", (event) => {

        if (reducedMotion.matches) return;

        const rect = section.getBoundingClientRect();

        section.style.setProperty(
            "--project-mouse-x",
            `${event.clientX - rect.left}px`
        );

        section.style.setProperty(
            "--project-mouse-y",
            `${event.clientY - rect.top}px`
        );

    });

    section.addEventListener("pointerleave", () => {

        section.style.setProperty(
            "--project-mouse-x",
            "-500px"
        );

        section.style.setProperty(
            "--project-mouse-y",
            "-500px"
        );

    });

    // Smooth Scroll Reveal
    const observer = new IntersectionObserver(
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

    section.querySelectorAll(".project-reveal").forEach((el, index) => {

        el.style.setProperty(
            "--reveal-delay",
            `${Math.min(index * 150, 600)}ms`
        );

        observer.observe(el);

    });

});