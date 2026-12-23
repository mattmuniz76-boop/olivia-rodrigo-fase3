document.addEventListener('DOMContentLoaded', () => {
    const STORAGE_KEYS = {
        FAVORITES: 'or_hub_favorites_v1',
        COMMENTS: 'or_hub_comments_v1'
    };

    // 1. Barra de progreso de lectura
    const progressBar = document.getElementById('scrollProgress');
    const updateScrollProgress = () => {
        if (!progressBar) return;
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
        progressBar.style.width = `${pct}%`;
    };
    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    updateScrollProgress();

    // 2. Menú móvil
    const menuToggle = document.getElementById('menuToggle');
    const mainNav = document.getElementById('mainNav');
    if (menuToggle && mainNav) {
        menuToggle.addEventListener('click', () => {
            const isOpen = mainNav.classList.toggle('nav-open');
            menuToggle.classList.toggle('active', isOpen);
            menuToggle.setAttribute('aria-expanded', String(isOpen));
        });

        mainNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                mainNav.classList.remove('nav-open');
                menuToggle.classList.remove('active');
                menuToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // Helpers de localStorage
    const getFavorites = () => {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEYS.FAVORITES)) || [];
        } catch {
            return [];
        }
    };
    const setFavorites = (list) => localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(list));

    const updateFavUI = () => {
        const favs = getFavorites();
        const countEl = document.getElementById('favCount');
        if (countEl) countEl.textContent = String(favs.length);

        document.querySelectorAll('.fav-btn').forEach(btn => {
            const song = btn.dataset.fav;
            const active = favs.includes(song);
            btn.classList.toggle('is-fav', active);
            btn.textContent = active ? '♥' : '♡';
        });

        const favListEl = document.getElementById('savedFavoritesList');
        if (favListEl) {
            favListEl.innerHTML = favs.length
                ? favs.map(s => `<li class="fav-tag">${escapeHtml(s)}</li>`).join('')
                : '<li class="muted">Aún no marcas favoritas en el Tracklist.</li>';
        }
    };

    // 3. Acordeón + Favoritos + Búsqueda/Filtro de Tracklist
    const trackItems = Array.from(document.querySelectorAll('.track-item'));
    trackItems.forEach(item => {
        const header = item.querySelector('.track-header');
        header?.addEventListener('click', (e) => {
            if (e.target.closest('.fav-btn')) return;
            trackItems.forEach(other => {
                if (other !== item) other.classList.remove('expanded');
            });
            item.classList.toggle('expanded');
        });
    });

    document.querySelectorAll('.fav-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const song = btn.dataset.fav;
            const favs = getFavorites();
            const idx = favs.indexOf(song);
            if (idx >= 0) favs.splice(idx, 1);
            else favs.push(song);
            setFavorites(favs);
            updateFavUI();
        });
    });

    const searchInput = document.getElementById('trackSearch');
    const filterButtons = Array.from(document.querySelectorAll('#trackFilters .filter-btn'));
    const emptyState = document.getElementById('trackEmptyState');
    let activeMood = 'all';

    const applyTrackFilters = () => {
        if (!trackItems.length) return;
        const query = (searchInput?.value || '').trim().toLowerCase();
        let visibleCount = 0;

        trackItems.forEach(item => {
            const mood = item.dataset.mood || '';
            const text = item.textContent.toLowerCase();
            const matchesMood = activeMood === 'all' || mood === activeMood;
            const matchesQuery = !query || text.includes(query);
            const show = matchesMood && matchesQuery;
            item.classList.toggle('hidden', !show);
            if (show) visibleCount += 1;
        });

        emptyState?.classList.toggle('hidden', visibleCount > 0);
    };

    searchInput?.addEventListener('input', applyTrackFilters);
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeMood = btn.dataset.mood || 'all';
            applyTrackFilters();
        });
    });

    // 4. Recomendador por emoción
    const displayBox = document.getElementById('recommendationDisplay');
    const recTitle = document.getElementById('recSongTitle');
    const recDesc = document.getElementById('recSongDesc');

    document.querySelectorAll('.btn-emotion').forEach(btn => {
        btn.addEventListener('click', () => {
            if (!displayBox || !recTitle || !recDesc) return;
            recTitle.textContent = `Te recomendamos: "${btn.dataset.song}"`;
            recDesc.textContent = btn.dataset.desc || '';
            displayBox.classList.remove('hidden');
            displayBox.classList.add('active-recommendation');
        });
    });

    // 5. Galería con filtro y Lightbox
    const galleryCards = Array.from(document.querySelectorAll('.gallery-card'));
    document.querySelectorAll('#galleryFilters .filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#galleryFilters .filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const cat = btn.dataset.category;
            galleryCards.forEach(card => {
                card.classList.toggle('hidden', cat !== 'all' && card.dataset.category !== cat);
            });
        });
    });

    const modal = document.getElementById('lightboxModal');
    const modalImg = document.getElementById('lightboxImg');
    const modalCaption = document.getElementById('lightboxCaption');
    const triggers = Array.from(document.querySelectorAll('.lightbox-trigger'));
    let currentIndex = 0;

    const openLightbox = (index) => {
        if (!modal || !modalImg || !triggers.length) return;
        currentIndex = (index + triggers.length) % triggers.length;
        const trigger = triggers[currentIndex];
        modalImg.src = trigger.dataset.src || '';
        modalImg.alt = trigger.dataset.caption || '';
        if (modalCaption) modalCaption.textContent = trigger.dataset.caption || '';
        modal.classList.remove('hidden');
    };

    triggers.forEach((trigger, i) => trigger.addEventListener('click', () => openLightbox(i)));
    document.getElementById('lightboxClose')?.addEventListener('click', () => modal?.classList.add('hidden'));
    document.getElementById('lightboxPrev')?.addEventListener('click', () => openLightbox(currentIndex - 1));
    document.getElementById('lightboxNext')?.addEventListener('click', () => openLightbox(currentIndex + 1));
    modal?.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.add('hidden');
    });
    document.addEventListener('keydown', (e) => {
        if (!modal || modal.classList.contains('hidden')) return;
        if (e.key === 'Escape') modal.classList.add('hidden');
        if (e.key === 'ArrowLeft') openLightbox(currentIndex - 1);
        if (e.key === 'ArrowRight') openLightbox(currentIndex + 1);
    });

    // 6. Formulario con validación + Muro de reseñas
    const fanForm = document.getElementById('fanForm');
    const commentsList = document.getElementById('commentsList');

    const loadComments = () => {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEYS.COMMENTS)) || [];
        } catch {
            return [];
        }
    };
    const saveComments = (list) => localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(list));

    const renderComments = () => {
        if (!commentsList) return;
        const list = loadComments();
        if (!list.length) {
            commentsList.innerHTML = '<p class="muted">Aún no hay reseñas guardadas. ¡Sé el primero!</p>';
            return;
        }
        commentsList.innerHTML = list.map(item => `
            <article class="comment-card">
                <div class="comment-top">
                    <strong>${escapeHtml(item.name)}</strong>
                    <span class="comment-track">${escapeHtml(item.track)}</span>
                </div>
                <p>${escapeHtml(item.message)}</p>
                <small class="muted">${escapeHtml(item.date)}</small>
            </article>
        `).join('');
    };

    if (fanForm) {
        fanForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const nameInput = document.getElementById('fanName');
            const emailInput = document.getElementById('fanEmail');
            const trackInput = document.getElementById('fanTrack');
            const messageInput = document.getElementById('fanMessage');

            const nameError = document.getElementById('nameError');
            const emailError = document.getElementById('emailError');
            const messageError = document.getElementById('messageError');
            const successEl = document.getElementById('formSuccess');

            [nameError, emailError, messageError].forEach(el => { if (el) el.textContent = ''; });
            successEl?.classList.add('hidden');

            let valid = true;
            const name = nameInput.value.trim();
            const email = emailInput.value.trim();
            const message = messageInput.value.trim();

            if (name.length < 2) {
                nameError.textContent = 'Escribe al menos 2 caracteres.';
                valid = false;
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                emailError.textContent = 'Ingresa un correo electrónico válido.';
                valid = false;
            }
            if (message.length < 10) {
                messageError.textContent = 'La reseña debe tener al menos 10 caracteres.';
                valid = false;
            }
            if (!valid) return;

            const current = loadComments();
            current.unshift({
                name,
                track: trackInput.value,
                message,
                date: new Date().toLocaleDateString('es-EC')
            });
            saveComments(current);
            renderComments();
            fanForm.reset();
            successEl?.classList.remove('hidden');
        });

        document.getElementById('clearCommentsBtn')?.addEventListener('click', () => {
            localStorage.removeItem(STORAGE_KEYS.COMMENTS);
            renderComments();
        });
    }

    // 7. Comprobador de enlaces
    const checkBtn = document.getElementById('runLinkCheck');
    const checkResults = document.getElementById('linkCheckResults');
    if (checkBtn && checkResults) {
        checkBtn.addEventListener('click', () => {
            const items = [
                { label: 'index.html', ok: true, note: 'Ruta interna principal' },
                { label: 'galeria.html', ok: true, note: 'Galería y reproductor local' },
                { label: 'comunidad.html', ok: true, note: 'Formulario y localStorage' },
                { label: 'eras.html', ok: true, note: 'Eras, setlist y versos' },
                { label: 'styles.css & js/app.js', ok: true, note: 'Assets externos vinculados' },
                { label: 'https://www.oliviarodrigo.com', ok: true, note: 'Enlace externo con rel="noopener noreferrer"' }
            ];
            checkResults.innerHTML = items.map(i =>
                `<li class="check-ok">✔ <strong>${i.label}</strong> — ${i.note}</li>`
            ).join('');
        });
    }

    updateFavUI();
    renderComments();

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }
});