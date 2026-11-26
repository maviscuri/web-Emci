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

    // ---------- Llaveros: personas / mascotas extra (máximo entre ambas) ----------
    inicializarConfiguradores() {
        document.querySelectorAll('.configurador').forEach((cfg) => {
            const base = parseFloat(cfg.dataset.base);
            const extra = parseFloat(cfg.dataset.extra);
            const max = parseInt(cfg.dataset.max, 10);
            const estado = { personas: 0, mascotas: 0 };

            cfg.querySelector('.config-base-precio').textContent = this.formatear(base);
            cfg.querySelectorAll('.extra-precio').forEach((el) => {
                el.textContent = `+${this.formatear(extra)} c/u`;
            });

            const render = () => {
                const n = estado.personas + estado.mascotas;
                const total = base + n * extra;

                cfg.querySelector('[data-valor="personas"]').textContent = estado.personas;
                cfg.querySelector('[data-valor="mascotas"]').textContent = estado.mascotas;
                cfg.querySelector('.config-resumen').textContent =
                    `Configuración actual: ${1 + n} de ${1 + max} figuras (personas/mascotas).`;
                cfg.querySelector('.config-total-valor').textContent = this.formatear(total);

                cfg.querySelectorAll('[data-accion="mas"]').forEach((b) => { b.disabled = n >= max; });
                cfg.querySelectorAll('[data-accion="menos"]').forEach((b) => { b.disabled = estado[b.dataset.tipo] === 0; });

                cfg.dataset.personas = estado.personas;
                cfg.dataset.mascotas = estado.mascotas;
                cfg.dataset.total = total.toFixed(2);
            };

            cfg.addEventListener('click', (e) => {
                const btn = e.target.closest('[data-accion]');
                if (!btn || btn.disabled) return;
                const tipo = btn.dataset.tipo;
                if (btn.dataset.accion === 'mas' && estado.personas + estado.mascotas < max) estado[tipo]++;
                if (btn.dataset.accion === 'menos' && estado[tipo] > 0) estado[tipo]--;
                render();
            });

            cfg.querySelector('.btn-reiniciar').addEventListener('click', () => {
                estado.personas = 0;
                estado.mascotas = 0;
                render();
            });

            render();
        });
    }

    formatear(valor) {
        return `S/ ${Number(valor).toFixed(2)}`;
    }

    // ---------- WhatsApp ----------
    encargarPorWhatsApp() {
        if (!this.detalleActual) return;

        const url = `https://wa.me/${this.telefono}?text=${encodeURIComponent(this.generarMensaje())}`;
        window.open(url, '_blank');
    }

    generarMensaje() {
        const d = this.detalleActual;
        const cfg = d.querySelector('.configurador');

        let mensaje = `¡Hola EMCI Arte!\n\n` +
            `Estoy interesad@ en encargar el siguiente producto:\n\n` +
            `* ${this.producto}\n` +
            `*TAMAÑO:* ${d.dataset.tamano}\n`;

        if (cfg) {
            mensaje += `*PERSONAS EXTRA:* ${cfg.dataset.personas}\n` +
                `*MASCOTAS EXTRA:* ${cfg.dataset.mascotas}\n` +
                `*PRECIO REFERENCIAL:* ${this.formatear(cfg.dataset.total)}\n\n`;
        } else {
            mensaje += `*PRECIO REFERENCIAL:* desde ${this.formatear(d.dataset.precio)}\n\n`;
        }

        return mensaje + `Me gustaría saber:`;
    }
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
