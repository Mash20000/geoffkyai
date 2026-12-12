// Geoff Support Website: shared script

// ---------- Footer year ----------
document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
});

// ---------- Contact form: validates, then opens WhatsApp with the message pre-filled ----------
const WHATSAPP_NUMBER = "254798890529"; // international format, no + or spaces

const form = document.getElementById("contact-form");

if (form) {
    form.addEventListener("submit", (event) => {
        event.preventDefault();

        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const data = new FormData(form);
        const name = data.get("name").trim();
        const code = data.get("code");
        const phone = data.get("phone").trim();
        const message = data.get("message").trim();

        const text =
            `Hello Dr. Geof, my name is ${name}.\n` +
            `Phone: ${code} ${phone}\n\n${message}`;

        const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
        window.open(url, "_blank", "noopener");
        form.reset();
    });
}

// ---------- Cursor magnifier ----------
// A glass lens follows the cursor. Inside it is a scaled copy of the page,
// so the real pixels under the cursor are magnified as it moves.
(() => {
    const hasMouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!hasMouse || reducedMotion) return;

    const SIZE = 170; // lens diameter in px (keep in sync with --lens-size in CSS)
    const ZOOM = 1.9; // magnification factor
    const SMOOTHING = 0.28; // 0-1, higher = snappier, lower = more liquid
    const R = SIZE / 2;

    const lens = document.createElement("div");
    lens.className = "lens";
    lens.setAttribute("aria-hidden", "true");
    lens.inert = true;

    const page = document.createElement("div");
    page.className = "lens-page";
    lens.append(page);
    document.body.append(lens);

    // Copy the page into the lens (without ids, scripts or the lens itself)
    function build() {
        page.replaceChildren();
        page.style.width = document.body.offsetWidth + "px";
        page.style.height = document.body.offsetHeight + "px";

        for (const node of document.body.children) {
            if (node === lens || node.tagName === "SCRIPT") continue;
            const copy = node.cloneNode(true);
            copy.removeAttribute("id");
            copy.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
            copy.querySelectorAll("img").forEach((img) => (img.loading = "eager"));
            page.append(copy);
        }
        render();
    }

    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;
    let started = false;
    let frame = null;

    function render() {
        lens.style.transform = `translate3d(${x - R}px, ${y - R}px, 0)`;
        page.style.transform =
            `translate3d(${R - ZOOM * (x + scrollX)}px, ${R - ZOOM * (y + scrollY)}px, 0) scale(${ZOOM})`;
    }

    function tick() {
        x += (targetX - x) * SMOOTHING;
        y += (targetY - y) * SMOOTHING;
        render();

        if (Math.abs(targetX - x) > 0.1 || Math.abs(targetY - y) > 0.1) {
            frame = requestAnimationFrame(tick);
        } else {
            x = targetX;
            y = targetY;
            render();
            frame = null;
        }
    }

    function schedule() {
        if (frame === null) frame = requestAnimationFrame(tick);
    }

    // Hide the lens over form controls so typing stays readable
    const isFormControl = (el) => el instanceof Element && el.closest("input, textarea, select, button, label");

    document.addEventListener("pointermove", (event) => {
        if (event.pointerType !== "mouse") return;

        targetX = event.clientX;
        targetY = event.clientY;

        if (!started) {
            x = targetX;
            y = targetY;
            started = true;
        }

        lens.classList.toggle("is-active", !isFormControl(event.target));
        schedule();
    });

    document.documentElement.addEventListener("mouseleave", () => lens.classList.remove("is-active"));
    window.addEventListener("blur", () => lens.classList.remove("is-active"));
    window.addEventListener("scroll", schedule, { passive: true });

    // Rebuild when the page size changes (resize, images loading, fonts)
    let resizeTimer;
    new ResizeObserver(() => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(build, 150);
    }).observe(document.body);

    build();
})();
