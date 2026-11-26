// Menú hamburguesa (web y móvil) + comportamiento de la barra superior
class MenuHamburguesa {
    constructor() {
        this.header = document.querySelector('.main-header');
        this.hamburger = document.getElementById('hamburger');
        this.navMenu = document.querySelector('.nav-menu');
        this.navLinks = document.querySelectorAll('.nav-link');
        this.init();
    }

    init() {
        if (!this.hamburger || !this.navMenu) {
            console.warn('Elementos del menú no encontrados');
            return;
        }

        this.hamburger.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleMenu();
        });

        this.hamburger.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.toggleMenu();
            }
        });

        this.navLinks.forEach((link) => {
            link.addEventListener('click', (e) => this.handleLinkClick(e, link));
        });

        // Cerrar al hacer clic fuera del menú o al presionar Escape
        document.addEventListener('click', (e) => {
            if (this.isOpen() && !this.navMenu.contains(e.target) && !this.hamburger.contains(e.target)) {
                this.closeMenu();
            }
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen()) this.closeMenu();
        });

        this.initHeader();
        this.initActiveLink();
    }

    isOpen() {
        return this.navMenu.classList.contains('active');
    }

    toggleMenu() {
        this.isOpen() ? this.closeMenu() : this.openMenu();
    }

    openMenu() {
        this.hamburger.classList.add('active');
        this.navMenu.classList.add('active');
        this.hamburger.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
    }

    closeMenu() {
        this.hamburger.classList.remove('active');
        this.navMenu.classList.remove('active');
        this.hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = 'auto';
    }

    handleLinkClick(e, link) {
        const href = link.getAttribute('href') || '';
        this.closeMenu();

        // Enlace a una sección de la misma página: desplazamiento suave
        if (href.startsWith('#')) {
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                history.pushState(null, '', href);
            }
        }
        // Cualquier otro enlace (catálogo, index.html#...) navega normalmente
    }

    // La barra es blanca sobre el hero y se vuelve transparente después de él.
    // En páginas sin hero (catálogo, productos) se mantiene blanca.
    initHeader() {
        const hero = document.querySelector('.hero');
        if (!this.header || !hero) return;

        const update = () => {
            const limite = hero.offsetTop + hero.offsetHeight - this.header.offsetHeight;
            this.header.classList.toggle('scrolled', window.scrollY >= limite);
        };

        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        update();
    }

    initActiveLink() {
        const enIndex = document.querySelector('.hero');

        if (enIndex) {
            // Resalta la sección visible en el inicio
            const ids = ['inicio', 'nosotros', 'portafolio', 'encargos', 'faq'];
            const observer = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const id = entry.target.id;
                    this.navLinks.forEach((link) => {
                        link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
                    });
                });
            }, { rootMargin: '-20% 0px -70% 0px', threshold: 0 });

            ids.forEach((id) => {
                const el = document.getElementById(id);
                if (el) observer.observe(el);
            });
        } else {
            // Catálogo, formatos y páginas de producto → resalta "Catálogo"
            this.navLinks.forEach((link) => {
                const esCatalogo = (link.getAttribute('href') || '').endsWith('catalogo.html');
                link.classList.toggle('active', esCatalogo);
            });
        }
    }
}

document.addEventListener('DOMContentLoaded', function () {
    new MenuHamburguesa();
});
