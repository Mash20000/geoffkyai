// Geoff Support Website: small shared script

// Keep the footer year current
document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
});

// Contact form: validates, then opens WhatsApp with the message pre-filled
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
