/* ============================================================
   Student Service Hub — Shared front-end utilities
   Loaded on every public page (not the admin dashboard's own JS).
   ============================================================ */

// ---------- Theme (dark / light) ----------
(function initTheme() {
  const saved = localStorage.getItem("ssh-theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const theme = saved || (prefersDark ? "dark" : "light");
  document.documentElement.classList.toggle("dark", theme === "dark");
})();

function toggleTheme() {
  const isDark = document.documentElement.classList.toggle("dark");
  localStorage.setItem("ssh-theme", isDark ? "dark" : "light");
  updateThemeIcons(isDark);
}

function updateThemeIcons(isDark) {
  document.querySelectorAll("[data-theme-icon]").forEach((el) => {
    const wantDark = el.getAttribute("data-theme-icon") === "dark";
    el.classList.toggle("hidden", isDark ? !wantDark : wantDark);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  updateThemeIcons(document.documentElement.classList.contains("dark"));

  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", toggleTheme);
  });

  // ---------- Mobile nav ----------
  const menuBtn = document.querySelector("[data-menu-toggle]");
  const mobileMenu = document.querySelector("[data-mobile-menu]");
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => {
      mobileMenu.classList.toggle("hidden");
      menuBtn.setAttribute(
        "aria-expanded",
        mobileMenu.classList.contains("hidden") ? "false" : "true"
      );
    });
  }

  // ---------- Active nav link ----------
  const path = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("[data-nav-link]").forEach((a) => {
    if (a.getAttribute("href") === path) a.classList.add("active");
  });

  // ---------- Scroll reveal ----------
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in-view"));
  }

  // ---------- Footer year ----------
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  // ---------- Page loader fade-out ----------
  const loader = document.querySelector(".page-loader");
  if (loader) {
    window.addEventListener("load", () => {
      setTimeout(() => loader.classList.add("hide"), 250);
    });
  }

  // ---------- FAQ accordion ----------
  document.querySelectorAll("[data-faq-trigger]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const panel = trigger.nextElementSibling;
      const icon = trigger.querySelector("[data-faq-icon]");
      const isOpen = panel.style.maxHeight;
      document.querySelectorAll("[data-faq-trigger] + div").forEach((p) => (p.style.maxHeight = null));
      document.querySelectorAll("[data-faq-icon]").forEach((i) => i.classList.remove("rotate-45"));
      if (!isOpen) {
        panel.style.maxHeight = panel.scrollHeight + "px";
        if (icon) icon.classList.add("rotate-45");
      }
    });
  });
});

// ---------- Helpers reused across pages ----------

/** Builds a WhatsApp click-to-chat link with a pre-filled message. */
function buildWhatsAppLink(phoneNumberE164, message) {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${phoneNumberE164}?text=${encoded}`;
}

/** Simple toast notification (no dependency). */
function showToast(message, type = "success") {
  const el = document.createElement("div");
  const colors = {
    success: "bg-emerald-600",
    error: "bg-red-600",
    info: "bg-slate-800"
  };
  el.className = `fixed bottom-6 right-6 z-[9999] ${colors[type] || colors.info} text-white px-5 py-3 rounded-xl shadow-2xl text-sm font-semibold animate-[fadeIn_.3s_ease]`;
  el.textContent = message;
  document.body.appendChild(el);
  setTimeout(() => {
    el.style.transition = "opacity .4s ease, transform .4s ease";
    el.style.opacity = "0";
    el.style.transform = "translateY(10px)";
    setTimeout(() => el.remove(), 400);
  }, 3200);
}

// Expose to inline scripts / module scripts
window.buildWhatsAppLink = buildWhatsAppLink;
window.showToast = showToast;
window.toggleTheme = toggleTheme;
