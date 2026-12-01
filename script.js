function toggleMenu() {
    const menu = document.getElementById("menu");
    const overlay = document.getElementById("overlay");
    const button = document.querySelector(".menu-button");
    const isOpen = menu.classList.toggle("active");
    overlay.classList.toggle("active", isOpen);
    button.setAttribute("aria-expanded", String(isOpen));
}

function closeMenu() {
    document.getElementById("menu").classList.remove("active");
    document.getElementById("overlay").classList.remove("active");
    document.querySelector(".menu-button").setAttribute("aria-expanded", "false");
}

function dismissCookie() {
    document.getElementById("cookie-note").classList.add("hidden");
}

function openWhatsAppWithLead(event) {
    event.preventDefault();
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const message = document.getElementById("message").value.trim();
    const text = `Hello Ceylonforce,\nName: ${name}\nEmail: ${email}\nMessage: ${message}`;
    window.open(`https://wa.me/94768886044?text=${encodeURIComponent(text)}`, "_blank", "noopener");
}
