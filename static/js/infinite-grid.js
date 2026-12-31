document.addEventListener("DOMContentLoaded", () => {

    const section = document.querySelector(".skills-section");

    if (!section) return;

    const baseGrid = section.querySelector(".skills-grid-layer");
    const spotlightGrid = section.querySelector(".skills-grid-spotlight");

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    let offsetX = 0;
    let offsetY = 0;

    let animationId = null;
    let isVisible = false;
    let lastTime = 0;

    // Mouse Spotlight
    section.addEventListener("pointermove", (event) => {
        if (reducedMotion.matches) return;

        const rect = section.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        section.style.setProperty("--mouse-x", `${x}px`);
        section.style.setProperty("--mouse-y", `${y}px`);
    });

    section.addEventListener("pointerleave", () => {
        section.style.setProperty("--mouse-x", "-500px");
        section.style.setProperty("--mouse-y", "-500px");
    });

    // Infinite Grid Movement
    function animate(time) {
        if (!isVisible) return;

        if (!lastTime) lastTime = time;

        const delta = Math.min(time - lastTime, 50);
        lastTime = time;

        // Approximately 30px per second
        offsetX = (offsetX + delta * 0.03) % 40;
        offsetY = (offsetY + delta * 0.03) % 40;

        const position = `${offsetX}px ${offsetY}px`;

        baseGrid.style.backgroundPosition = position;
        spotlightGrid.style.backgroundPosition = position;

        animationId = requestAnimationFrame(animate);
    }

    function start() {
        if (isVisible) return;

        isVisible = true;
        lastTime = 0;

        if (!reducedMotion.matches) {
            animationId = requestAnimationFrame(animate);
        }
    }

    function stop() {
        isVisible = false;

        if (animationId !== null) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }
    }

    // Run animation only when Skills is visible
    const gridObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    start();
                } else {
                    stop();
                }
            });
        },
        { threshold: 0.05 }
    );

    gridObserver.observe(section);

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

    section.querySelectorAll(".skills-reveal").forEach((el, index) => {
        el.style.setProperty(
            "--reveal-delay",
            `${Math.min(index * 120, 720)}ms`
        );

        revealObserver.observe(el);
    });

});