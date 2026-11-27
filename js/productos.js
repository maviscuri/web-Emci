// Páginas de producto: galería deslizable, selector de tamaño, configurador y WhatsApp
class SistemaProductos {
    constructor() {
        this.producto = document.querySelector('.producto-titulo')?.textContent.trim() || 'Producto Personalizado';
        this.detalleActual = null;
        this.telefono = '51961671940';
    }

    inicializar() {
        this.inicializarGaleria();
        this.inicializarTamanos();
        this.inicializarConfiguradores();
    }

    // ---------- Galería: scroll horizontal con puntos ----------
    inicializarGaleria() {
        const slider = document.getElementById('galeriaSlider');
        const dots = document.querySelectorAll('.galeria-dot');
        if (!slider || !dots.length) return;

        const actualizar = () => {
            const indice = Math.round(slider.scrollLeft / slider.clientWidth);
            dots.forEach((dot, i) => dot.classList.toggle('active', i === indice));
        };

        let pendiente = false;
        slider.addEventListener('scroll', () => {
            if (pendiente) return;
            pendiente = true;
            requestAnimationFrame(() => {
                actualizar();
                pendiente = false;
            });
        }, { passive: true });

        dots.forEach((dot, i) => {
            dot.addEventListener('click', () => {
                slider.scrollTo({ left: i * slider.clientWidth, behavior: 'smooth' });
            });
        });
    }

    // ---------- Tamaños: al elegir uno se muestra su cuadro de detalle ----------
    inicializarTamanos() {
        const botones = document.querySelectorAll('.tamano-btn');
        const detalles = document.querySelectorAll('.tamano-detalle');
        const hint = document.getElementById('tamanoHint');

        botones.forEach((btn) => {
            btn.addEventListener('click', () => {
                botones.forEach((b) => {
                    const activo = b === btn;
                    b.classList.toggle('active', activo);
                    b.setAttribute('aria-pressed', activo ? 'true' : 'false');
                });

                this.detalleActual = null;
                detalles.forEach((d) => {
                    const coincide = d.dataset.tamano === btn.dataset.tamano;
                    d.hidden = !coincide;
                    if (coincide) this.detalleActual = d;
                });

                if (hint) hint.hidden = true;
            });
        });
    }


  // ---------- WhatsApp ----------
encargarPorWhatsApp() {
    if (!this.detalleActual) return;

    const url = `https://wa.me/${this.telefono}?text=${encodeURIComponent(this.generarMensaje())}`;
    window.open(url, '_blank');
}

generarMensaje() {
    const d = this.detalleActual;

    const mensaje = `¡Hola EMCI Arte!\n\n` +
        `Estoy interesad@ en encargar el siguiente producto:\n\n` +
        `* ${this.producto}\n` +
        `* ${d.dataset.tamano}\n` +
        `*Precio:* ${this.formatear(d.dataset.precio)}\n\n` +
        `Me gustaría saber...`;

    return mensaje;
}

document.addEventListener('DOMContentLoaded', function () {
    window.sistemaProductos = new SistemaProductos();
    window.sistemaProductos.inicializar();
});

// Función global usada por los botones de WhatsApp
function encargarPorWhatsApp() {
    if (window.sistemaProductos) {
        window.sistemaProductos.encargarPorWhatsApp();
    }
}
