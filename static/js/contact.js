document.addEventListener("DOMContentLoaded", () => {
    const section = document.getElementById("contact");

    if (!section) return;

    const copyButton = section.querySelector("#copyEmail");
    const copyToast = section.querySelector("#copyToast");

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    /* =====================================
       COPY EMAIL
    ===================================== */

    let toastTimer;

    function showToast(message, success = true) {
        if (!copyToast) return;

        copyToast.innerHTML = "";

        const icon = document.createElement("span");
        icon.textContent = success ? "✓" : "!";

        copyToast.appendChild(icon);
        copyToast.appendChild(
            document.createTextNode(` ${message}`)
        );

        copyToast.classList.add("show");

        clearTimeout(toastTimer);

        toastTimer = setTimeout(() => {
            copyToast.classList.remove("show");
        }, 2500);
    }

    async function copyEmail() {
        const email = "haisokhengg@gmail.com";

        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(email);
            } else {
                const textarea = document.createElement("textarea");

                textarea.value = email;
                textarea.style.position = "fixed";
                textarea.style.opacity = "0";

                document.body.appendChild(textarea);

                textarea.select();

                const copied = document.execCommand("copy");

                textarea.remove();

                if (!copied) {
                    throw new Error("Copy failed");
                }
            }

            showToast("Email copied successfully!");

        } catch (error) {
            showToast("Unable to copy email. Please copy it manually.", false);
        }
    }

    if (copyButton) {
        copyButton.addEventListener("click", copyEmail);
    }

    /* =====================================
       SMOOTH SCROLL REVEAL
    ===================================== */

    const elements = section.querySelectorAll(
        ".contact-header, .email-card, .social-card, .contact-footer"
    );

    if (reducedMotion.matches || !("IntersectionObserver" in window)) {
        elements.forEach(element => {
            element.classList.add("contact-visible");
        });
        return;
    }

    const revealObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("contact-visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.12,
            rootMargin: "0px 0px -40px 0px"
        }
    );

    elements.forEach((element, index) => {
        element.style.setProperty(
            "--contact-delay",
            `${Math.min(index * 150, 600)}ms`
        );

        revealObserver.observe(element);
    });
});