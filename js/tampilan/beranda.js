/* TAMPILAN (markup halaman). Logika ada di js/fungsi. */

function renderLanding(container) {
    container.innerHTML = `
                <div class="flex-1 flex flex-col animate-fade-in">
                    <section class="gg-hero">
                        <div class="gg-hero-in">
                            <div class="gg-hero-copy">
                                <h1 class="gg-h1">Latih Kemampuanmu Di <span class="gg-pen">Gealdo<svg viewBox="0 0 300 18" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 11C60 4 110 15 160 8S250 5 297 10"/></svg></span></h1>
                                <p class="gg-lead">Platform pembelajaran khusus tingkat SMP untuk meningkatkan kemampuan dan cara berpikir</p>
                                <div class="gg-cta">
                                    <button onclick="router.navigate('onboarding')" class="gg-btn gg-btn-main"><span>Latih Kemampuanmu</span><i data-lucide="arrow-right" class="w-5 h-5"></i></button>
                                    <button onclick="router.navigate('modules')" class="gg-btn gg-btn-alt"><i data-lucide="book-open" class="w-5 h-5"></i><span>Lihat Materi</span></button>
                                </div>
                            </div>
                        </div>
                    </section>
                    <section class="gg-sec">
                        <div class="gg-wrap">
                            <div class="gg-sec-head"><h2>Keunggulan Gealdo</h2></div>
                            <div class="gg-feats">
                                <div class="gg-feat card-3d animate-pop-in">
                                    <div class="gg-ico"><i data-lucide="clipboard-check" class="w-6 h-6"></i></div>
                                    <h3>Diagnosis Pintar</h3>
                                    <p>Tes awal mengukur pemahaman awal dan memetakan kelemahan konsep secara akurat.</p>
                                </div>
                                <div class="gg-feat card-3d animate-pop-in" style="animation-delay: 0.1s;">
                                    <div class="gg-ico"><i data-lucide="compass" class="w-6 h-6"></i></div>
                                    <h3>Pendamping Belajar</h3>
                                    <p>Ditemani pendamping belajar 24/7 yang membimbing langkah demi langkah tanpa langsung memberikan jawaban instan.</p>
                                </div>
                                <div class="gg-feat card-3d animate-pop-in" style="animation-delay: 0.2s;">
                                    <div class="gg-ico"><i data-lucide="target" class="w-6 h-6"></i></div>
                                    <h3>Analisis Kesalahan</h3>
                                    <p>Setiap jawaban salah dievaluasi untuk memberikan rekomendasi latihan ulang yang tepat sasaran.</p>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>`;
}
