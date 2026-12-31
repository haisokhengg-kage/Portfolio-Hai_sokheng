// =====================================
// SMOOTH INERTIA SCROLL
// =====================================

let lenis = null;

if (
    window.Lenis &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {

    lenis = new Lenis({
        duration: 1.2,
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.5,
        lerp: 0.05
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

}

document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // 1. MOUSE GLOW EFFECT
    // =====================================

    const portfolio = document.getElementById("portfolio");
    const mouseGlow = document.getElementById("mouseGlow");

    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    if (portfolio && mouseGlow) {

        portfolio.addEventListener("pointermove", (event) => {

            if (reduceMotion.matches) return;

            const rect = portfolio.getBoundingClientRect();

            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;

            mouseGlow.style.left = `${x}px`;
            mouseGlow.style.top = `${y}px`;

        });

    }


    // =====================================
    // 2. CUSTOM CURSOR
    // =====================================

    const dot = document.getElementById("cursorDot");
    const ring = document.getElementById("cursorRing");

    if (
        dot &&
        ring &&
        window.matchMedia("(pointer: fine)").matches &&
        !reduceMotion.matches
    ) {

        let mouseX = 0;
        let mouseY = 0;

        let ringX = 0;
        let ringY = 0;

        document.addEventListener("mousemove", (e) => {

            mouseX = e.clientX;
            mouseY = e.clientY;

            dot.style.opacity = "1";
            ring.style.opacity = "1";

            dot.style.transform =
                `translate(${mouseX - 4}px, ${mouseY - 4}px)`;

        });

        function animateCursor() {

            ringX += (mouseX - ringX) * 0.15;
            ringY += (mouseY - ringY) * 0.15;

            const size = ring.classList.contains("hover")
                ? 54
                : 36;

            ring.style.transform =
                `translate(${ringX - size / 2}px, ${ringY - size / 2}px)`;

            requestAnimationFrame(animateCursor);

        }

        animateCursor();

        document.querySelectorAll("a, button").forEach((element) => {

            element.addEventListener("mouseenter", () => {
                ring.classList.add("hover");
            });

            element.addEventListener("mouseleave", () => {
                ring.classList.remove("hover");
            });

        });

        document.addEventListener("mouseleave", () => {

            dot.style.opacity = "0";
            ring.style.opacity = "0";

        });

    }


    // =====================================
    // 3. NAVBAR ELEMENTS
    // =====================================

    const navbar = document.getElementById("mainNavbar");

    const menuButton = document.getElementById("mobileMenuButton");
    const mobileMenu = document.getElementById("mobileMenu");

    const navLinks = document.querySelectorAll(
        ".nav-link[data-section]"
    );

    const sections = document.querySelectorAll(
        "#home, #about, #skills, #projects,#education, #contact"
    );


    // =====================================
    // 4. ACTIVE NAVIGATION
    // =====================================

    function setActiveLink(sectionId) {

        navLinks.forEach((link) => {

            const isActive =
                link.dataset.section === sectionId;

            link.classList.toggle("is-active", isActive);

            if (isActive) {

                link.setAttribute(
                    "aria-current",
                    "location"
                );

            } else {

                link.removeAttribute("aria-current");

            }

        });

    }

    // Initial active section
    setActiveLink(
        window.location.hash.replace("#", "") || "home"
    );


    // =====================================
    // 5. SMOOTH SCROLL + CLICK NAVIGATION
    // =====================================

    navLinks.forEach((link) => {

        link.addEventListener("click", (event) => {

            const sectionId = link.dataset.section;

            const target = document.getElementById(sectionId);

            if (!target) return;

            event.preventDefault();

            if (lenis) {
                lenis.scrollTo(target, {
                    offset: -100
                });
            } else {
                target.scrollIntoView({
                    behavior: "instant",
                    block: "start"
                });
            }

            setActiveLink(sectionId);

            history.replaceState(null, "", `#${sectionId}`);

            // Close mobile menu
            if (mobileMenu && menuButton) {

                mobileMenu.classList.add("hidden");

                menuButton.setAttribute(
                    "aria-expanded",
                    "false"
                );

            }

        });

    });


    // =====================================
    // 6. SCROLL SPY
    // =====================================

    if (sections.length > 0) {

        const sectionObserver = new IntersectionObserver(
            (entries) => {

                const visibleSections = entries
                    .filter(entry => entry.isIntersecting)
                    .sort((a, b) =>
                        b.intersectionRatio - a.intersectionRatio
                    );

                if (visibleSections.length > 0) {

                    const activeSection =
                        visibleSections[0].target.id;

                    setActiveLink(activeSection);

                    history.replaceState(
                        null,
                        "",
                        `#${activeSection}`
                    );

                }

            },
            {
                root: null,
                rootMargin: "-20% 0px -55% 0px",
                threshold: [0, 0.1, 0.25, 0.5]
            }
        );

        sections.forEach((section) => {
            sectionObserver.observe(section);
        });

    }


    // =====================================
    // 7. NAVBAR SCROLL EFFECT
    // =====================================

    function handleNavbarScroll() {

        if (!navbar) return;

        navbar.classList.toggle(
            "scrolled",
            window.scrollY > 30
        );

    }

    window.addEventListener(
        "scroll",
        handleNavbarScroll,
        { passive: true }
    );

    handleNavbarScroll();


    // =====================================
    // 8. MOBILE MENU TOGGLE
    // =====================================

    if (menuButton && mobileMenu) {

        menuButton.addEventListener("click", () => {

            const isOpen =
                !mobileMenu.classList.contains("hidden");

            mobileMenu.classList.toggle("hidden", isOpen);

            menuButton.setAttribute(
                "aria-expanded",
                String(!isOpen)
            );

        });

        // Close menu after selecting a link
        mobileMenu.querySelectorAll("a").forEach((link) => {

            link.addEventListener("click", () => {

                mobileMenu.classList.add("hidden");

                menuButton.setAttribute(
                    "aria-expanded",
                    "false"
                );

            });

        });

    }

});
