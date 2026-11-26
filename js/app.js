// Página de inicio: carrusel del hero, animaciones, pasos deslizables y FAQ.
// (El menú hamburguesa y el comportamiento de la barra están en menu.js)

// Carrusel del hero
class Carousel {
  constructor() {
    this.track = document.querySelector(".carousel-track");
    this.slides = document.querySelectorAll(".carousel-slide");
    this.dots = document.querySelectorAll(".dot");
    this.prevBtn = document.querySelector(".carousel-control.prev");
    this.nextBtn = document.querySelector(".carousel-control.next");
    this.currentSlide = 0;
    this.slideCount = this.slides.length;
    this.autoSlideInterval = null;

    this.init();
  }

  init() {
    this.prevBtn.addEventListener("click", () => this.prevSlide());
    this.nextBtn.addEventListener("click", () => this.nextSlide());

    this.dots.forEach((dot, index) => {
      dot.addEventListener("click", () => this.goToSlide(index));
    });

    this.startAutoSlide();

    this.track.addEventListener("mouseenter", () => this.stopAutoSlide());
    this.track.addEventListener("mouseleave", () => this.startAutoSlide());

    this.addTouchSupport();
  }

  goToSlide(index) {
    this.currentSlide = index;
    this.updateCarousel();
  }

  nextSlide() {
    this.currentSlide = (this.currentSlide + 1) % this.slideCount;
    this.updateCarousel();
  }

  prevSlide() {
    this.currentSlide =
      (this.currentSlide - 1 + this.slideCount) % this.slideCount;
    this.updateCarousel();
  }

  updateCarousel() {
    this.track.style.transform = `translateX(-${this.currentSlide * 100}%)`;

    this.slides.forEach((slide) => slide.classList.remove("active"));
    this.slides[this.currentSlide].classList.add("active");

    this.dots.forEach((dot) => dot.classList.remove("active"));
    this.dots[this.currentSlide].classList.add("active");
  }

  startAutoSlide() {
    this.stopAutoSlide();
    this.autoSlideInterval = setInterval(() => {
      this.nextSlide();
    }, 5000);
  }

  stopAutoSlide() {
    if (this.autoSlideInterval) {
      clearInterval(this.autoSlideInterval);
      this.autoSlideInterval = null;
    }
  }

  addTouchSupport() {
    let startX = 0;
    let endX = 0;

    this.track.addEventListener("touchstart", (e) => {
      startX = e.touches[0].clientX;
    });

    this.track.addEventListener("touchend", (e) => {
      endX = e.changedTouches[0].clientX;
      this.handleSwipe(startX, endX);
    });
  }

  handleSwipe(startX, endX) {
    const swipeThreshold = 50;
    const diff = startX - endX;

    if (Math.abs(diff) > swipeThreshold) {
      if (diff > 0) {
        this.nextSlide();
      } else {
        this.prevSlide();
      }
    }
  }
}

document.addEventListener("DOMContentLoaded", function () {
  new Carousel();
  iniciarCinta();

  // Pasos de "Cómo encargar": botones para desplazarse hacia los lados
  const pasosGrid = document.getElementById("pasosGrid");
  const pasosPrev = document.querySelector(".pasos-btn.prev");
  const pasosNext = document.querySelector(".pasos-btn.next");

  if (pasosGrid && pasosPrev && pasosNext) {
    const desplazar = (direccion) => {
      const card = pasosGrid.querySelector(".paso-card");
      const gap = parseFloat(getComputedStyle(pasosGrid).columnGap) || 24;
      const ancho = card ? card.offsetWidth + gap : 320;
      pasosGrid.scrollBy({ left: direccion * ancho, behavior: "smooth" });
    };
    pasosPrev.addEventListener("click", () => desplazar(-1));
    pasosNext.addEventListener("click", () => desplazar(1));
  }
});

// Cinta de anuncios: repite el texto para llenar el ancho y lo desplaza de izquierda a derecha
function iniciarCinta() {
  const cinta = document.querySelector(".cinta-anuncio");
  const track = cinta && cinta.querySelector(".cinta-track");
  const original = track && track.querySelector(".cinta-grupo");
  if (!original) return;

  const plantilla = original.cloneNode(true);
  const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)");

  const construir = () => {
    track.innerHTML = "";
    if (sinMovimiento.matches) {
      track.appendChild(plantilla.cloneNode(true));
      return;
    }

    // medir el ancho de un grupo
    track.appendChild(plantilla.cloneNode(true));
    const ancho = track.firstElementChild.offsetWidth || 1;
    track.innerHTML = "";

    // dos mitades idénticas, cada una más ancha que la pantalla, para un bucle sin saltos
    const copias = Math.ceil(cinta.offsetWidth / ancho) + 1;
    for (let mitad = 0; mitad < 2; mitad++) {
      const set = document.createElement("div");
      set.className = "cinta-set";
      for (let i = 0; i < copias; i++) {
        const grupo = plantilla.cloneNode(true);
        if (mitad || i) grupo.setAttribute("aria-hidden", "true");
        set.appendChild(grupo);
      }
      track.appendChild(set);
    }
    track.style.setProperty("--cinta-duracion", `${(copias * ancho) / 60}s`); // ~60 px por segundo
  };

  let temporizador;
  window.addEventListener("resize", () => {
    clearTimeout(temporizador);
    temporizador = setTimeout(construir, 200);
  });
  sinMovimiento.addEventListener("change", construir);
  construir();
}

// FAQ Accordion
const faqQuestions = document.querySelectorAll(".faq-question");
faqQuestions.forEach((question) => {
  question.setAttribute("aria-expanded", "false");
  question.addEventListener("click", () => {
    question.classList.toggle("active");
    const answer = question.nextElementSibling;
    const abierto = question.classList.contains("active");

    question.setAttribute("aria-expanded", abierto ? "true" : "false");
    answer.style.maxHeight = abierto ? answer.scrollHeight + "px" : "0";
  });
});

// FOOTER: efecto de aparición al hacer scroll
const footerCols = document.querySelectorAll(".footer-col");
const footerObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.opacity = "1";
          entry.target.style.transform = "translateY(0)";
        }, index * 200);
      }
    });
  },
  { threshold: 0.1 }
);

footerCols.forEach((col) => {
  col.style.opacity = "0";
  col.style.transform = "translateY(20px)";
  col.style.transition = "opacity 0.5s ease, transform 0.5s ease";
  footerObserver.observe(col);
});

// Animaciones de los títulos de sección
const headers = document.querySelectorAll(".section-header");

const headerObserver = new IntersectionObserver(
  (entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("animate__animated", "animate__fadeInDown");
        obs.unobserve(entry.target); // se anima solo una vez
      }
    });
  },
  { threshold: 0.3 }
);

headers.forEach((header) => {
  headerObserver.observe(header);
});
