/* =========================================================================
   BABAÇU TECH — SCRIPT.JS
   Vanilla JavaScript only. No frameworks.
   Handles: preloader, sticky header, mobile menu, hero parallax,
   animated counters, gallery lightbox, contact form and AOS init.
   ========================================================================= */

document.addEventListener("DOMContentLoaded", () => {
  initPreloader();
  initAOS();
  initHeaderScroll();
  initMobileMenu();
  initSmoothAnchorClose();
  initParallax();
  initCounters();
  initLightbox();
  initContactForm();
  initBackToTop();
  document.getElementById("anoAtual").textContent = new Date().getFullYear();
});

/* -------------------------------------------------------------------------
   Preloader — hides once the window has fully loaded
------------------------------------------------------------------------- */
function initPreloader() {
  const preloader = document.getElementById("preloader");
  if (!preloader) return;

  window.addEventListener("load", () => {
    setTimeout(() => preloader.classList.add("loaded"), 300);
  });

  // Fallback in case 'load' already fired
  setTimeout(() => preloader.classList.add("loaded"), 2500);
}

/* -------------------------------------------------------------------------
   AOS — Animate On Scroll initialization
------------------------------------------------------------------------- */
function initAOS() {
  if (typeof AOS !== "undefined") {
    AOS.init({
      duration: 700,
      easing: "ease-out-cubic",
      once: true,
      offset: 60,
    });
  }
}

/* -------------------------------------------------------------------------
   Header — changes appearance after scrolling past the hero
------------------------------------------------------------------------- */
function initHeaderScroll() {
  const header = document.getElementById("header");
  if (!header) return;

  const toggle = () => {
    if (window.scrollY > 60) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  };

  toggle();
  window.addEventListener("scroll", toggle, { passive: true });
}

/* -------------------------------------------------------------------------
   Mobile menu — hamburger toggle
------------------------------------------------------------------------- */
function initMobileMenu() {
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  if (!navToggle || !navMenu) return;

  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    navToggle.classList.toggle("active", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

/* Close the mobile menu automatically after a nav link is clicked */
function initSmoothAnchorClose() {
  const navMenu = document.getElementById("navMenu");
  const navToggle = document.getElementById("navToggle");
  if (!navMenu) return;

  navMenu.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("open");
      if (navToggle) {
        navToggle.classList.remove("active");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  });
}

/* -------------------------------------------------------------------------
   Parallax — subtle depth effect on the hero background image
------------------------------------------------------------------------- */
function initParallax() {
  const heroBg = document.querySelector(".hero-bg");
  if (!heroBg) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion) return;

  window.addEventListener(
    "scroll",
    () => {
      const scrollY = window.scrollY;
      const heroHeight = document.querySelector(".hero").offsetHeight;
      if (scrollY < heroHeight) {
        heroBg.style.transform = `translateY(${scrollY * 0.35}px) scale(1.05)`;
      }
    },
    { passive: true }
  );
}

/* -------------------------------------------------------------------------
   Animated counters — triggers when the stats section enters the viewport
   Numbers are read from the `data-target` attribute, making them easy to edit
   directly in index.html.
------------------------------------------------------------------------- */
function initCounters() {
  const counters = document.querySelectorAll(".stat-number");
  if (!counters.length) return;

  const animateCounter = (el) => {
    const target = parseFloat(el.dataset.target || "0");
    const suffix = el.dataset.suffix || "";
    const duration = 1600;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
      const value = Math.round(target * eased);
      el.textContent = value + suffix;
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };

    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );

  counters.forEach((counter) => observer.observe(counter));
}

/* -------------------------------------------------------------------------
   Lightbox — simple custom gallery viewer (no external library required)
------------------------------------------------------------------------- */
function initLightbox() {
  const items = document.querySelectorAll(".galeria-item");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const closeBtn = document.querySelector(".lightbox-close");
  if (!items.length || !lightbox) return;

  const openLightbox = (src, caption) => {
    lightboxImg.src = src;
    lightboxImg.alt = caption;
    lightboxCaption.textContent = caption;
    lightbox.classList.add("active");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    lightbox.classList.remove("active");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  items.forEach((item) => {
    item.addEventListener("click", () => {
      openLightbox(item.dataset.full, item.dataset.caption);
    });
  });

  closeBtn.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });
}

/* -------------------------------------------------------------------------
   Contact form — sends the message straight to Babaçu Tech's Gmail
   (babacutech@gmail.com) using FormSubmit (https://formsubmit.co), a free
   service that forwards form submissions by e-mail without needing a
   backend server. The form is submitted via fetch/AJAX so the visitor
   stays on the page and sees an inline confirmation message.

   IMPORTANT (one-time step): the FIRST message ever sent through this form
   will make FormSubmit send an "activation" e-mail to babacutech@gmail.com.
   Someone needs to open that e-mail and click the confirmation link once —
   after that, every future message from the site is delivered normally.
------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById("contatoForm");
  const feedback = document.getElementById("formFeedback");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      feedback.style.color = "#b3452f";
      feedback.textContent = "Preencha todos os campos corretamente antes de enviar.";
      return;
    }

    const nome = form.nome.value.trim();
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.innerHTML;

    submitBtn.disabled = true;
    submitBtn.innerHTML = "Enviando...";
    feedback.style.color = "";
    feedback.textContent = "";

    try {
      const formData = new FormData(form);

      const response = await fetch(form.action, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: formData,
      });

      if (!response.ok) throw new Error("Falha no envio");

      feedback.style.color = "#3e7c59";
      feedback.textContent = `Obrigado, ${nome}! Sua mensagem foi enviada para o nosso e-mail. Em breve entraremos em contato.`;
      form.reset();
    } catch (err) {
      feedback.style.color = "#b3452f";
      feedback.textContent =
        "Não foi possível enviar agora. Tente novamente ou escreva diretamente para babacutech@gmail.com.";
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnText;
    }
  });
}

/* -------------------------------------------------------------------------
   Back to top button
------------------------------------------------------------------------- */
function initBackToTop() {
  const btn = document.getElementById("backToTop");
  if (!btn) return;

  window.addEventListener(
    "scroll",
    () => {
      btn.classList.toggle("visible", window.scrollY > 500);
    },
    { passive: true }
  );

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}