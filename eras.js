document.addEventListener('DOMContentLoaded', () => {
    // 1. Setlist de 3 canciones
    const setlistChips = Array.from(document.querySelectorAll('#setlistOptions .setlist-chip'));
    const setlistSummary = document.getElementById('setlistSummary');

    if (setlistChips.length && setlistSummary) {
        const updateSetlistSummary = () => {
            const selected = setlistChips.filter(chip => chip.classList.contains('selected'));
            if (selected.length < 3) {
                setlistSummary.textContent = `Llevas ${selected.length} de 3 canciones elegidas.`;
                return;
            }
            const names = selected.map(c => c.dataset.song).join(' → ');
            const moods = selected.map(c => c.dataset.mood);
            let vibe = 'cierre equilibrado entre calma y actitud';
            if (moods.filter(m => m === 'healing').length >= 2) vibe = 'final íntimo para llorar bonito';
            else if (moods.filter(m => m === 'freedom').length >= 2) vibe = 'encore explosivo para irte con todo';
            setlistSummary.textContent = `Tu encore: ${names} — ${vibe}.`;
        };

        setlistChips.forEach(chip => {
            chip.addEventListener('click', () => {
                const isSelected = chip.classList.contains('selected');
                const count = setlistChips.filter(c => c.classList.contains('selected')).length;
                if (!isSelected && count >= 3) {
                    setlistChips.find(c => c.classList.contains('selected'))?.classList.remove('selected');
                }
                chip.classList.toggle('selected');
                updateSetlistSummary();
            });
        });
    }

    // 2. Filtro de versos por disco (morado / violeta / rosa)
    const verseCards = Array.from(document.querySelectorAll('#versesGrid .verse-card'));
    document.querySelectorAll('#verseFilters .filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#verseFilters .filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const era = btn.dataset.era;
            verseCards.forEach(card => {
                card.classList.toggle('hidden', era !== 'all' && card.dataset.era !== era);
            });
        });
    });

    // 3. Copiar verso al portapapeles
    document.querySelectorAll('.copy-verse-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
            const quote = btn.closest('.verse-card')?.querySelector('.verse-quote')?.textContent?.trim() || '';
            const prev = btn.textContent;
            try {
                await navigator.clipboard.writeText(quote);
                btn.textContent = '¡Copiado!';
            } catch {
                btn.textContent = 'Listo';
            }
            setTimeout(() => {
                btn.textContent = prev;
            }, 1400);
        });
    });
});
