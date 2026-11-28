/* =====================================================================
   EFEK SUARA HOVER (WebAudio, tanpa file audio)
   Catatan: browser baru mengizinkan suara setelah pengguna klik/ketuk sekali.
   ===================================================================== */

const Sfx = {
    ctx: null,
    on: true,
    last: 0,
    ensure() {
        if (!this.ctx) {
            try {
                this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            }
            catch (e) {
                return false;
            }
        }

        if (this.ctx.state === 'suspended')
            this.ctx.resume().catch(() => {
            });

        return this.ctx.state === 'running' || this.ctx.state === 'suspended';
    },
    tick() {
        if (!this.on || !this.ensure() || this.ctx.state !== 'running')
            return;

        const now = performance.now();

        if (now - this.last < 70)
            return;

        this.last = now;

        const t = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();

        const gain = this.ctx.createGain();

        osc.type = 'sine';

        osc.frequency.setValueAtTime(780, t);

        osc.frequency.exponentialRampToValueAtTime(1180, t + 0.07);

        gain.gain.setValueAtTime(0.0001, t);

        gain.gain.exponentialRampToValueAtTime(0.045, t + 0.012);

        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);

        osc.connect(gain).connect(this.ctx.destination);

        osc.start(t);
        osc.stop(t + 0.12);
    },
    note(freqs, step = 0.085, vol = 0.05) {
        if (!this.on || !this.ensure() || this.ctx.state !== 'running')
            return;

        const t0 = this.ctx.currentTime;

        freqs.forEach((f, i) => {
            const t = t0 + i * step, osc = this.ctx.createOscillator(), gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(f, t);

            gain.gain.setValueAtTime(0.0001, t);

            gain.gain.exponentialRampToValueAtTime(vol, t + 0.012);

            gain.gain.exponentialRampToValueAtTime(0.0001, t + step + 0.07);

            osc.connect(gain).connect(this.ctx.destination);

            osc.start(t);
            osc.stop(t + step + 0.08);
        });
    },
    send() {
        this.note([620, 930]);
    },
    recv() {
        this.note([880, 1175, 1480]);
    }
};

document.addEventListener('pointerdown', () => Sfx.ensure(), { passive: true });

document.addEventListener('keydown', () => Sfx.ensure(), { passive: true });

document.addEventListener('mouseover', (e) => {
    const t = e.target.closest && e.target.closest('button, a, select, [role="button"], [onclick], input[type="submit"], input[type="checkbox"], label[for]');

    if (t && !(e.relatedTarget && t.contains(e.relatedTarget)) && !t.disabled)
        Sfx.tick();
});

function soundBtnHtml() {
    return `<i data-lucide="${Sfx.on ? 'volume-2' : 'volume-x'}" class="w-4 h-4"></i><span>${Sfx.on ? 'Efek suara: Aktif' : 'Efek suara: Mati'}</span>`;
}

function updateSoundBtn() {
    const b = document.getElementById('sound-toggle');

    if (b)
        b.innerHTML = soundBtnHtml();
}

function toggleSound() {
    Sfx.on = !Sfx.on;

    appState.settings.sound = Sfx.on;
    saveState();

    updateSoundBtn();

    icons();

    if (Sfx.on) {
        Sfx.last = 0;
        Sfx.tick();
    }
}
