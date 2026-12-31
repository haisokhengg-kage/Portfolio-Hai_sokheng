document.addEventListener("DOMContentLoaded", () => {
    const section = document.getElementById("about");
    const canvas = document.getElementById("kineticGrid");

    if (!section || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const CELL = 55;
    const RADIUS = 260;
    const MAX_WARP = 24;
    const LERP = 0.055;

    const mouse = { x: -9999, y: -9999 };
    const target = { x: -9999, y: -9999 };

    const ripples = [];

    let width = 0;
    let height = 0;
    let animationId = null;
    let isVisible = false;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    function resize() {
        const rect = section.getBoundingClientRect();

        width = rect.width;
        height = rect.height;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function lerp(a, b, t) {
        return a + (b - a) * t;
    }

    function warpedPoint(x, y, col, row, cols, rows) {
        const edgeMargin = 1.5;

        const colPin = Math.min(
            col / edgeMargin,
            (cols - 1 - col) / edgeMargin,
            1
        );

        const rowPin = Math.min(
            row / edgeMargin,
            (rows - 1 - row) / edgeMargin,
            1
        );

        const pin = Math.max(0, colPin * colPin * rowPin * rowPin);

        const dx = x - mouse.x;
        const dy = y - mouse.y;
        const distance = Math.hypot(dx, dy);

        const proximity =
            Math.max(0, 1 - distance / RADIUS) * pin;

        let offsetX = 0;
        let offsetY = 0;

        if (distance < RADIUS && distance > 0) {
            const t = distance / RADIUS;
            const falloff =
                (1 - t) * (1 - t) *
                Math.min(1, distance / 60);

            const amount = falloff * MAX_WARP * pin;

            offsetX -= (dx / distance) * amount;
            offsetY -= (dy / distance) * amount;
        }

        for (const ripple of ripples) {
            const rx = x - ripple.x;
            const ry = y - ripple.y;
            const dist = Math.hypot(rx, ry);
            const diff = dist - ripple.radius;

            if (Math.abs(diff) < 55 && dist > 0) {
                const strength =
                    (1 - Math.abs(diff) / 55) *
                    ripple.opacity * 18 * pin;

                const direction = diff < 0 ? 1 : -1;

                offsetX += (rx / dist) * strength * direction;
                offsetY += (ry / dist) * strength * direction;
            }
        }

        return {
            x: x + offsetX,
            y: y + offsetY,
            proximity
        };
    }

    function draw(time) {
        ctx.clearRect(0, 0, width, height);

        const cols = Math.max(2, Math.ceil(width / CELL)) + 1;
        const rows = Math.max(2, Math.ceil(height / CELL)) + 1;

        const cellW = width / (cols - 1);
        const cellH = height / (rows - 1);

        const points = [];

        for (let row = 0; row < rows; row++) {
            points[row] = [];

            for (let col = 0; col < cols; col++) {
                points[row][col] = warpedPoint(
                    col * cellW,
                    row * cellH,
                    col,
                    row,
                    cols,
                    rows
                );
            }
        }

        // Grid lines
        function drawLine(a, b) {
            const proximity =
                (a.proximity + b.proximity) / 2;

            const alpha = lerp(0.13, 0.9, proximity);

            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);

            ctx.strokeStyle =
                `rgba(${Math.round(lerp(255, 74, proximity))},` +
                `${Math.round(lerp(255, 158, proximity))},` +
                `255,${alpha})`;

            ctx.lineWidth = lerp(0.8, 1.5, proximity);
            ctx.stroke();
        }

        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols - 1; col++) {
                drawLine(
                    points[row][col],
                    points[row][col + 1]
                );
            }
        }

        for (let col = 0; col < cols; col++) {
            for (let row = 0; row < rows - 1; row++) {
                drawLine(
                    points[row][col],
                    points[row + 1][col]
                );
            }
        }

        // Grid nodes
        for (const row of points) {
            for (const point of row) {
                const t = point.proximity;

                ctx.beginPath();
                ctx.arc(
                    point.x,
                    point.y,
                    lerp(1.8, 3.2, t),
                    0,
                    Math.PI * 2
                );

                ctx.fillStyle =
                    `rgba(${Math.round(lerp(255, 74, t))},` +
                    `${Math.round(lerp(255, 158, t))},` +
                    `255,${lerp(0.2, 1, t)})`;

                ctx.fill();
            }
        }

        // Ripple rings
        for (let i = ripples.length - 1; i >= 0; i--) {
            const ripple = ripples[i];
            const age = (time - ripple.born) / 1000;

            ripple.radius = Math.max(0, age * 400);
            ripple.opacity = Math.max(0, 1 - age * 1.2);

            if (ripple.opacity <= 0) {
                ripples.splice(i, 1);
                continue;
            }

            ctx.beginPath();
            ctx.arc(
                ripple.x,
                ripple.y,
                ripple.radius,
                0,
                Math.PI * 2
            );

            ctx.strokeStyle =
                `rgba(100,180,255,${ripple.opacity * 0.28})`;

            ctx.lineWidth = 1.5;
            ctx.stroke();
        }
    }

    function animate(time) {
        if (!isVisible) return;

        mouse.x = lerp(mouse.x, target.x, LERP);
        mouse.y = lerp(mouse.y, target.y, LERP);

        draw(time);

        animationId = requestAnimationFrame(animate);
    }

    function start() {
        if (animationId !== null) return;

        isVisible = true;

        if (reducedMotion.matches) {
            draw(performance.now());
            return;
        }

        animationId = requestAnimationFrame(animate);
    }

    function stop() {
        isVisible = false;

        if (animationId !== null) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }
    }

    resize();

    // Track mouse relative to About Section
    section.addEventListener("pointermove", (event) => {
        const rect = section.getBoundingClientRect();

        target.x = event.clientX - rect.left;
        target.y = event.clientY - rect.top;
    });

    section.addEventListener("pointerleave", () => {
        target.x = -9999;
        target.y = -9999;
        mouse.x = -9999;
        mouse.y = -9999;
    });

    section.addEventListener("click", (event) => {
        if (reducedMotion.matches) return;

        const rect = section.getBoundingClientRect();

        ripples.push({
            x: event.clientX - rect.left,
            y: event.clientY - rect.top,
            radius: 0,
            opacity: 1,
            born: performance.now()
        });
    });

    // Resize canvas when section size changes
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(section);

    // Run only when visible
    const visibilityObserver = new IntersectionObserver(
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

    visibilityObserver.observe(section);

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

section.querySelectorAll(".about-reveal").forEach((el, index) => {
    el.style.setProperty(
        "--reveal-delay",
        `${Math.min(index * 150, 750)}ms`
    );

    revealObserver.observe(el);
});
});