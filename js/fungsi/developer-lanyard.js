function triggerThanksEasterEgg() {
    router.navigate('developers');
}


/* =====================================================================
   LANYARD 3D  (simulasi Verlet: tali lentur + kartu dua sisi, tidak bisa putus)
   Sumbu: x kanan, y atas. Fisika dipisah dari tampilan (createLanyardSim).
   ===================================================================== */

function createLanyardSim(options = {}) {
    const o = {
        segments: 13,
        segLen: 0.3,
        cardW: 1.6,
        cardH: 2.1,
        gravity: 24,
        damping: 0.9935,
        iterations: 14,
        ropeStiff: 0.55,
        maxStretch: 1.5,
        cardMass: 3,
        dt: 1 / 120,
        anchor: { x: 0, y: 4 },
        dragStiff: 0.42, // makin besar = kartu makin cepat mengikuti kursor
        maxDragStep: 0.03,
        reach: 1.28,
        maxSpeed: 0.3,
        yawK: 18,
        yawC: 2.4,
        ...options
    };

    const mk = (x, y, invMass) => ({ x, y, px: x, py: y, ix: x, iy: y, invMass });

    const rope = [];

    for (let i = 0; i <= o.segments; i++)
        rope.push(mk(o.anchor.x, o.anchor.y - i * o.segLen, i === 0 ? 0 : 1));

    const R = rope[rope.length - 1], cm = 1 / o.cardMass, hw = o.cardW / 2;

    const A = mk(R.x - hw, R.y, cm), B = mk(R.x + hw, R.y, cm), C = mk(R.x + hw, R.y - o.cardH, cm), D = mk(R.x - hw, R.y - o.cardH, cm);

    const corners = [A, B, C, D], all = [...rope, ...corners], cons = [];

    const link = (a, b, k = 1, len = null, max = null) => cons.push({ a, b, k, len: len ?? Math.hypot(a.x - b.x, a.y - b.y), max });

    for (let i = 0; i < rope.length - 1; i++)
        link(rope[i], rope[i + 1], o.ropeStiff, o.segLen, o.segLen * o.maxStretch);

    link(R, A, 1, hw);
    link(R, B, 1, hw);
    link(A, B);
    link(B, C);
    link(C, D);
    link(D, A);
    link(A, C);
    link(B, D);

    const state = { yaw: 0, yawVel: 0, iyaw: 0, alpha: 0, grab: null, acc: 0 };

    const ipx = p => p.ix + (p.x - p.ix) * state.alpha, ipy = p => p.iy + (p.y - p.iy) * state.alpha;

    function clampReach(tx, ty) {
        const a = rope[0], maxR = o.segLen * o.segments * o.reach + o.cardH * 0.9;

        const dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy);

        return d <= maxR ? { tx, ty } : { tx: a.x + dx / d * maxR, ty: a.y + dy / d * maxR };
    }

    function solve(c) {
        const dx = c.b.x - c.a.x, dy = c.b.y - c.a.y, d = Math.hypot(dx, dy) || 1e-9, w = c.a.invMass + c.b.invMass;

        if (w === 0)
            return;

        let target = c.len, k = c.k;

        if (c.max && d > c.max) {
            target = c.max;
            k = 1;
        }

        const diff = (d - target) / d * k, ax = dx * diff, ay = dy * diff;

        c.a.x += ax * c.a.invMass / w;
        c.a.y += ay * c.a.invMass / w;

        c.b.x -= ax * c.b.invMass / w;
        c.b.y -= ay * c.b.invMass / w;
    }

    function integrate(dt) {
        const g = o.gravity * dt * dt;

        for (const p of all) {
            p.ix = p.x;
            p.iy = p.y;
        }

        state.iyaw = state.yaw;

        for (const p of all) {
            if (p.invMass === 0)
                continue;

            let vx = (p.x - p.px) * o.damping, vy = (p.y - p.py) * o.damping;

            const sp = Math.hypot(vx, vy);

            if (sp > o.maxSpeed) {
                vx *= o.maxSpeed / sp;
                vy *= o.maxSpeed / sp;
            }

            p.px = p.x;
            p.py = p.y;
            p.x += vx;
            p.y += vy - g;
        }
    }

    function relax() {
        if (state.grab) {
            const { p } = state.grab, { tx, ty } = clampReach(state.grab.tx, state.grab.ty);

            let mx = (tx - p.x) * o.dragStiff, my = (ty - p.y) * o.dragStiff;

            const m = Math.hypot(mx, my);

            if (m > o.maxDragStep) {
                mx *= o.maxDragStep / m;
                my *= o.maxDragStep / m;
            }

            p.x += mx;
            p.y += my;
        }

        for (const c of cons)
            solve(c);
    }

    function step(dt = o.dt) {
        integrate(dt);

        for (let it = 0; it < o.iterations; it++)
            relax();
    }

    return {
        rope,
        corners,
        state,
        step,
        integrate,
        relax,
        options: o,
        advance(sec) {
            state.acc += Math.min(sec, 0.05);

            let n = 0;

            while (state.acc >= o.dt && n < 6) {
                step(o.dt);
                state.acc -= o.dt;
                n++;
            }

            state.alpha = Math.min(1, state.acc / o.dt);
        },
        setAnchor(x, y) {
            const a = rope[0];
            a.x = a.px = a.ix = x;
            a.y = a.py = a.iy = y;
        },
        ropePoint(i) {
            const p = rope[i];
            return { x: ipx(p), y: ipy(p) };
        },
        pose() {
            const ax = ipx(A), ay = ipy(A), bx = ipx(B), by = ipy(B), cx_ = ipx(C), cy_ = ipy(C), dx_ = ipx(D), dy_ = ipy(D);

            const vx = ((A.x - A.px) + (B.x - B.px) + (C.x - C.px) + (D.x - D.px)) / 4 / o.dt;

            return {
                cx: (ax + bx + cx_ + dx_) / 4,
                cy: (ay + by + cy_ + dy_) / 4,
                angle: Math.atan2(by - ay, bx - ax),
                topX: (ax + bx) / 2,
                topY: (ay + by) / 2,
                vx,
                yaw: state.iyaw + (state.yaw - state.iyaw) * state.alpha
            };
        },
        nearestCorner(x, y) {
            let best = corners[0], bd = Infinity;

            for (const p of corners) {
                const d = (p.x - x) ** 2 + (p.y - y) ** 2;

                if (d < bd) {
                    bd = d;
                    best = p;
                }
            }

            return best;
        },
        grab(p, tx, ty) {
            state.grab = { p, tx, ty };
        },
        moveGrab(tx, ty) {
            if (state.grab) {
                state.grab.tx = tx;
                state.grab.ty = ty;
            }
        },
        release() {
            state.grab = null;
        },
        spin(v) {
            state.yawVel += v;
        }
    };
}

function lanyardRoundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);

    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);

    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
}

function lanyardWrap(g, text, maxW) {
    const lines = [];
    let line = '';

    for (const w of String(text).split(/\s+/)) {
        const t = line ? line + ' ' + w : w;

        if (g.measureText(t).width > maxW && line) {
            lines.push(line);
            line = w;
        }
        else
            line = t;
    }

    if (line)
        lines.push(line);

    return lines;
}
// Tekstur satu sisi kartu. Warna datar, tanpa gradasi.

function composeCardFace(dev, idx, side, imgEl) {
    const W = 640, H = 840, pad = 24;

    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;

    const g = cv.getContext('2d');

    g.fillStyle = side === 'front' ? '#ffffff' : dev.c2;
    lanyardRoundRect(g, 0, 0, W, H, 48);
    g.fill();

    if (side === 'front') {
        const px = 0, py = 0, pw = W, ph = H; // foto memenuhi seluruh sisi depan

        g.save();
        lanyardRoundRect(g, px, py, pw, ph, 48);
        g.clip();

        g.fillStyle = dev.c1;
        g.fillRect(px, py, pw, ph);

        if (imgEl && imgEl.complete && imgEl.naturalWidth) {
            const k = Math.max(pw / imgEl.naturalWidth, ph / imgEl.naturalHeight), iw = imgEl.naturalWidth * k, ih = imgEl.naturalHeight * k;

            g.drawImage(imgEl, px + (pw - iw) / 2, py + (ph - ih) / 2, iw, ih);
        }
        else {
            g.fillStyle = 'rgba(255,255,255,.12)';
            g.beginPath();
            g.arc(px + 110, py + 90, 130, 0, 7);
            g.fill();
            g.beginPath();
            g.arc(px + pw - 40, py + ph - 30, 170, 0, 7);
            g.fill();

            g.fillStyle = 'rgba(255,255,255,.94)';
            g.beginPath();
            g.arc(px + pw / 2, py + 230, 92, 0, 7);
            g.fill();

            g.beginPath();
            g.ellipse(px + pw / 2, py + ph + 20, 200, 190, 0, 0, 7);
            g.fill();

            g.fillStyle = dev.c2;
            g.textAlign = 'center';
            g.font = '800 84px Inter, sans-serif';
            g.fillText(dev.name.charAt(0), px + pw / 2, py + 262);
        }

        g.restore();
        /* sisi depan: hanya foto (lubang tali, kotak teks, dan label dihapus) */
    }
    else {
        g.fillStyle = '#1a1c1f';
        lanyardRoundRect(g, W / 2 - 62, 20, 124, 24, 12);
        g.fill();

        g.textAlign = 'left';
        g.fillStyle = '#ffffff';
        g.font = '800 46px Inter, sans-serif';

        lanyardWrap(g, dev.desc, W - 120).slice(0, 5).forEach((l, i) => g.fillText(l, 60, 200 + i * 60));

        g.fillStyle = 'rgba(255,255,255,.9)';
        g.font = '600 30px Inter, sans-serif';
        g.fillText(dev.task, 60, H - 150);

        for (let i = 0; i < 40; i++) {
            g.fillStyle = 'rgba(255,255,255,.55)';
            g.fillRect(60 + i * 13, H - 110, (i % 3) + 3, 44);
        }
    }

    return cv;
}

function composeStrapTexture(text, dev) {
    const W = 128, H = 512, cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;

    const g = cv.getContext('2d');

    g.fillStyle = dev.c1;
    g.fillRect(0, 0, W, H);

    g.fillStyle = dev.c2;
    g.fillRect(10, 0, 3, H);
    g.fillRect(W - 13, 0, 3, H);

    g.save();
    g.translate(W / 2, H / 2);
    g.rotate(-Math.PI / 2);

    g.fillStyle = '#ffffff';
    g.font = '800 38px Inter, sans-serif';
    g.textAlign = 'left';
    g.textBaseline = 'middle';

    g.fillText(text, -232, 2);

    const w2 = g.measureText(text).width;

    g.fillRect(-232 + w2 + 26, -7, 14, 14);

    g.restore();

    return cv;
}

function startLanyardScene(host) {
    if (!host || !window.THREE)
        return null;

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const CARD_W = 2.0, CARD_H = 2.625, FOV = 30, TOP_VIEW = 0.15, ANCHOR_Y = 0.35, PARK = 7;

    const tanH = Math.tan(FOV * Math.PI / 360);

    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');

    host.appendChild(canvas);

    const labelsEl = document.createElement('div');
    labelsEl.className = 'lanyard-labels';
    host.appendChild(labelsEl);

    let renderer;

    try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    }
    catch (e) {
        canvas.remove();
        labelsEl.remove();

        host.style.height = 'auto';
        host.innerHTML = '<p class="text-center text-sm text-slate-500 py-10">Tampilan 3D tidak tersedia di browser ini.</p>';

        return null;
    }

    renderer.setClearColor(0x000000, 0);

    renderer.outputEncoding = THREE.sRGBEncoding;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(FOV, 1, 4, 60);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x94a3b8, 0.9));

    const key = new THREE.DirectionalLight(0xffffff, 0.8);
    key.position.set(-3, 5, 7);
    scene.add(key);
    // ---- bentuk kartu

    function roundedShape(w, h, r) {
        const s = new THREE.Shape(), x = -w / 2, y = -h / 2;

        s.moveTo(x + r, y);
        s.lineTo(x + w - r, y);
        s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);

        s.lineTo(x + w, y + h - r);
        s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);

        s.lineTo(x + r, y + h);
        s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);

        s.lineTo(x, y + r);
        s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);

        return s;
    }

    const shape = roundedShape(CARD_W, CARD_H, 0.11);

    const bodyGeo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.04,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.012,
        bevelOffset: -0.012,
        bevelSegments: 2,
        curveSegments: 14
    });

    bodyGeo.translate(0, 0, -0.02);

    const faceGeo = new THREE.ShapeGeometry(shape, 14);

    {
        const pos = faceGeo.attributes.position, uv = new Float32Array(pos.count * 2);

        for (let i = 0; i < pos.count; i++) {
            uv[i * 2] = pos.getX(i) / CARD_W + 0.5;
            uv[i * 2 + 1] = pos.getY(i) / CARD_H + 0.5;
        }

        faceGeo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    }

    const clipGeo = new THREE.ExtrudeGeometry(roundedShape(0.46, 0.26, 0.07), {
        depth: 0.09,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.012,
        bevelSegments: 2,
        curveSegments: 10
    });

    clipGeo.translate(0, 0, -0.045);

    const ringGeo = new THREE.TorusGeometry(0.105, 0.026, 10, 24);

    const metal = new THREE.MeshStandardMaterial({ color: 0xd5d9e6, roughness: 0.32, metalness: 0.35 });

    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xcfd6e4, roughness: 0.5, metalness: 0.1 });
    // kilapan: garis miring bertepi tegas, tanpa gradasi

    const sheenUniforms = {
        uT: { value: -1 }
    };

    const sheenMat = new THREE.ShaderMaterial({
        uniforms: sheenUniforms,
        transparent: true,
        depthWrite: false,
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: 'uniform float uT; varying vec2 vUv; void main(){ if(uT<0.0) discard; float p = vUv.x*0.75 + vUv.y*0.65; float c = -0.3 + uT*1.95; float d1 = abs(p-c); float d2 = abs(p-c-0.15); float a = (1.0-smoothstep(0.066,0.074,d1))*0.22 + (1.0-smoothstep(0.02,0.026,d2))*0.15; if(a<=0.004) discard; gl_FragColor = vec4(1.0,0.985,0.92,a); }'
    });

    const tex = (cv, repeat) => {
        const t = new THREE.CanvasTexture(cv);
        t.encoding = THREE.sRGBEncoding;

        t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

        if (repeat)
            t.wrapS = t.wrapT = THREE.RepeatWrapping;

        return t;
    };

    const SAMPLES = 48, STRAP_W = 0.3;

    const SHADOW_LAYERS = [[1.0, 0.12], [1.08, 0.06]], SHADOW_DX = 0.1, SHADOW_DY = -0.17;

    const people = DEVELOPERS.map((dev, i) => {
        const imgEl = dev.img ? Object.assign(new Image(), { crossOrigin: 'anonymous' }) : null;

        const texFront = tex(composeCardFace(dev, i, 'front', imgEl));

        const card = new THREE.Group();
        card.rotation.order = 'ZYX';
        scene.add(card);

        card.add(new THREE.Mesh(bodyGeo, bodyMat));

        const face = new THREE.Mesh(faceGeo, new THREE.MeshBasicMaterial({ map: texFront }));

        face.position.z = 0.036;
        card.add(face);

        const sheen = new THREE.Mesh(faceGeo, sheenMat);

        sheen.position.z = 0.041;
        sheen.renderOrder = 2;
        card.add(sheen);

        const clip = new THREE.Mesh(clipGeo, metal);
        clip.position.set(0, CARD_H / 2 - 0.06, 0);
        card.add(clip);

        const ring = new THREE.Mesh(ringGeo, metal);
        ring.position.set(0, CARD_H / 2 + 0.09, 0);
        card.add(ring);

        card.userData.idx = i;
        // bayangan lembut: beberapa lapis siluet gelap di belakang kartu dan tali

        const shadowGroup = new THREE.Group();
        shadowGroup.rotation.order = 'ZYX';
        scene.add(shadowGroup);

        SHADOW_LAYERS.forEach(([sc, op]) => {
            const m = new THREE.Mesh(faceGeo, new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: op, depthWrite: false }));

            m.scale.set(sc, sc, 1);
            m.renderOrder = -2;
            shadowGroup.add(m);
        });

        const strapGeo = new THREE.BufferGeometry();

        const strapPos = new Float32Array((SAMPLES + 1) * 6), strapUV = new Float32Array((SAMPLES + 1) * 4), index = [];

        for (let k = 0; k < SAMPLES; k++) {
            const a = k * 2;
            index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }

        strapGeo.setAttribute('position', new THREE.BufferAttribute(strapPos, 3));

        strapGeo.setAttribute('uv', new THREE.BufferAttribute(strapUV, 2));

        strapGeo.setIndex(index);

        const strap = new THREE.Mesh(strapGeo, new THREE.MeshBasicMaterial({
            map: tex(composeStrapTexture('Gealdo WebCraft', dev), true),
            side: THREE.DoubleSide
        }));

        strap.frustumCulled = false;
        strap.position.z = -0.02;
        scene.add(strap);

        const strapShadows = SHADOW_LAYERS.map(([sc, op], k) => {
            const m = new THREE.Mesh(strapGeo, new THREE.MeshBasicMaterial({
                color: 0x0f172a,
                transparent: true,
                opacity: op * 0.9,
                depthWrite: false,
                side: THREE.DoubleSide
            }));

            m.frustumCulled = false;
            m.renderOrder = -2;
            m.position.set(SHADOW_DX + k * 0.012, SHADOW_DY - k * 0.012, -0.3);
            scene.add(m);
            return m;
        });

        const sim = createLanyardSim({
            anchor: { x: 0, y: ANCHOR_Y },
            cardW: CARD_W,
            cardH: CARD_H
        });

        const curve = new THREE.CatmullRomCurve3(Array.from({ length: sim.rope.length }, () => new THREE.Vector3()), false, 'centripetal');

        if (imgEl) {
            imgEl.onload = () => {
                texFront.image = composeCardFace(dev, i, 'front', imgEl);
                texFront.needsUpdate = true;
            };
            imgEl.src = dev.img;
        }

        const label = document.createElement('div');
        label.className = 'lanyard-label';

        label.innerHTML = `<div class="lanyard-name">${esc(dev.name)}</div><div class="lanyard-task" style="color:${dev.c1}">${esc(dev.task)}</div>`;

        labelsEl.appendChild(label);

        const parts = [card, shadowGroup, strap, ...strapShadows];
        parts.forEach(m => {
            m.visible = false;
        });

        label.style.opacity = '0';

        return {
            dev,
            card,
            shadowGroup,
            parts,
            sim,
            strapGeo,
            strapPos,
            strapUV,
            curve,
            label,
            ax: 0,
            ay: 0,
            on: false,
            intro: null
        };
    });
    // tinggi diam kartu (diukur dari simulasi) agar nama bisa dipasang tepat di bawahnya

    const probe = createLanyardSim({
        anchor: { x: 0, y: ANCHOR_Y },
        cardW: CARD_W,
        cardH: CARD_H
    });

    for (let k = 0; k < 900; k++)
        probe.step();

    const restBottom = Math.min(...probe.corners.map(p => p.y));

    const tmp = new THREE.Vector3(), tan = new THREE.Vector3(), prev = new THREE.Vector3();

    function updateStrap(P) {
        const pts = P.curve.points, sim = P.sim;

        for (let i = 0; i < pts.length; i++) {
            const q = sim.ropePoint(i);
            pts[i].set(q.x, q.y, 0);
        }

        const pose = sim.pose();
        pts[pts.length - 1].set(pose.topX, pose.topY, 0);

        P.curve.updateArcLengths();

        let v = 0, has = false;

        for (let i = 0; i <= SAMPLES; i++) {
            const t = i / SAMPLES;

            P.curve.getPointAt(t, tmp);
            P.curve.getTangentAt(t, tan);

            if (has)
                v += tmp.distanceTo(prev);

            prev.copy(tmp);
            has = true;

            const nx = -tan.y * STRAP_W / 2, ny = tan.x * STRAP_W / 2;

            P.strapPos.set([tmp.x + nx, tmp.y + ny, 0, tmp.x - nx, tmp.y - ny, 0], i * 6);

            P.strapUV.set([0, v, 1, v], i * 4);
        }

        P.strapGeo.attributes.position.needsUpdate = true;
        P.strapGeo.attributes.uv.needsUpdate = true;
    }
    // ---- tata letak (tanpa box: lebar mengikuti halaman, nama dipasang di bawah kartu)

    const LABEL_H = 92;

    let ppu = 60, worldW = 8, started = false, lastW = 0, lastH = 0, stack = false, rowPx = 0;

    function layout() {
        const w = Math.max(280, host.clientWidth);

        stack = w < 640; // layar kecil (HP): tiga kartu disusun atas ke bawah

        const content = (TOP_VIEW - restBottom) + 0.5;

        let total, rowWorld = 0;

        if (stack) {
            ppu = w * 0.24; // HP: kartu dikecilkan sedikit (~48% lebar layar)

            rowPx = content * ppu + LABEL_H;

            rowWorld = rowPx / ppu;

            total = Math.round(rowPx * people.length);
        }
        else {
            const stageH = Math.min(w * 0.9, 640);

            total = Math.round(stageH + LABEL_H);

            ppu = stageH / content;
            rowPx = total;
        }

        const halfH = total / ppu / 2;

        host.style.height = total + 'px';

        const pr = Math.min(window.devicePixelRatio || 1, 1.5, 4000 / total);

        if (Math.abs(pr - renderer.getPixelRatio()) > 0.01)
            renderer.setPixelRatio(pr);

        if (w !== lastW || total !== lastH) {
            renderer.setSize(w, total, false);
            lastW = w;
            lastH = total;
        }

        camera.aspect = w / total;

        camera.position.set(0, TOP_VIEW - halfH, halfH / tanH);

        camera.updateProjectionMatrix();

        worldW = w / ppu;

        const spacing = Math.min(3.0, worldW / 3.15);

        const labelOff = (TOP_VIEW - restBottom) * ppu + 14;

        people.forEach((P, i) => {
            const nx = stack ? 0 : (i - 1) * spacing, ny = stack ? -i * rowWorld : 0;

            const dx = nx - P.ax, dy = ny - P.ay;

            if (dx || dy)
                for (const p of [...P.sim.rope, ...P.sim.corners]) {
                    p.x += dx;
                    p.px += dx;
                    p.ix += dx;
                    p.y += dy;
                    p.py += dy;
                    p.iy += dy;
                }

            P.ax = nx;
            P.ay = ny;

            P.label.style.left = (w / 2 + nx * ppu) + 'px';

            P.label.style.top = ((stack ? i * rowPx : 0) + labelOff) + 'px';

            P.label.style.maxWidth = (stack ? w - 32 : Math.max(110, spacing * ppu - 12)) + 'px';
        });

        if (ready)
            renderer.render(scene, camera);
    }
    // posisi awal: parkir di atas layar, lalu jatuh

    people.forEach(P => {
        P.sim.setAnchor(P.ax, P.ay + ANCHOR_Y + PARK);

        for (const p of [...P.sim.rope.slice(1), ...P.sim.corners]) {
            p.y += PARK;
            p.py += PARK;
            p.iy += PARK;
        }
    });

    let ready = false;

    layout();
    ready = true;
    // tiap kartu mulai jatuh ketika barisnya terlihat di layar

    function activate(P, i, now) {
        P.on = true;
        P.parts.forEach(m => {
            m.visible = true;
        });

        P.sim.setAnchor(P.ax, P.ay + ANCHOR_Y + PARK);

        if (reduced) {
            P.sim.setAnchor(P.ax, P.ay + ANCHOR_Y);

            for (let k = 0; k < 900; k++)
                P.sim.step();

            P.label.style.opacity = '1';
        }
        else
            P.intro = { t: stack ? 0 : -i * 0.22, dur: 1.4 };
    }
    // ---- tumbukan antar kartu: titik sudut dan titik tengah sisi satu kartu didorong keluar dari kartu lain

    const SKIN = 0.03, REST = 0.7;

    const edgePts = sim => {
        const [A, B, C, D] = sim.corners;

        return [
            [[A, 1]],
            [[B, 1]],
            [[C, 1]],
            [[D, 1]],
            [[A, .5], [B, .5]],
            [[B, .5], [C, .5]],
            [[C, .5], [D, .5]],
            [[D, .5], [A, .5]]
        ];
    };

    function collidePair(sa, sb) {
        const V = sb.corners, pts = edgePts(sa);

        let area = 0;

        for (let e = 0; e < 4; e++) {
            const a = V[e], b = V[(e + 1) % 4];
            area += a.x * b.y - b.x * a.y;
        }

        const sg = area < 0 ? 1 : -1; // jaga-jaga jika kartu terbalik arah putarnya

        for (const pt of pts) {
            let px = 0, py = 0, wp = 0;

            for (const [q, k] of pt) {
                px += q.x * k;
                py += q.y * k;
                wp += k * k * q.invMass;
            }

            let best = -1, bestD = -Infinity, bestT = 0, nx = 0, ny = 0, inside = true;

            for (let e = 0; e < 4; e++) {
                const v0 = V[e], v1 = V[(e + 1) % 4], dx = v1.x - v0.x, dy = v1.y - v0.y, len = Math.hypot(dx, dy) || 1e-9;

                const ex = -dy / len * sg, ey = dx / len * sg; // normal keluar (kartu searah jarum jam)

                const d = (px - v0.x) * ex + (py - v0.y) * ey;

                if (d > SKIN) {
                    inside = false;
                    break;
                }

                if (d > bestD) {
                    bestD = d;
                    best = e;
                    nx = ex;
                    ny = ey;
                    bestT = Math.max(0, Math.min(1, ((px - v0.x) * dx + (py - v0.y) * dy) / (len * len)));
                }
            }

            if (!inside || best < 0)
                continue;

            const v0 = V[best], v1 = V[(best + 1) % 4];

            const we = (1 - bestT) * (1 - bestT) * v0.invMass + bestT * bestT * v1.invMass;

            const depth = Math.min(0.2, SKIN - bestD), lam = depth / ((wp + we) || 1e-9);
            // koreksi posisi sebagian "dibuang" dari kecepatan (REST) agar tumbukan tidak memantul liar

            const move = (q, dx, dy) => {
                q.x += dx;
                q.y += dy;
                q.px += dx * REST;
                q.py += dy * REST;
            };

            for (const [q, k] of pt)
                move(q, nx * lam * k * q.invMass, ny * lam * k * q.invMass);

            move(v0, -nx * lam * (1 - bestT) * v0.invMass, -ny * lam * (1 - bestT) * v0.invMass);

            move(v1, -nx * lam * bestT * v1.invMass, -ny * lam * bestT * v1.invMass);
        }
    }

    function collideCards() {
        for (let a = 0; a < people.length; a++)
            for (let b = a + 1; b < people.length; b++) {
                const sa = people[a].sim, sb = people[b].sim;

                if (Math.abs(sa.corners[0].y - sb.corners[0].y) > 4.5 || (Math.abs(sa.corners[0].x - sb.corners[0].x) > 4.5 && Math.abs(sa.corners[2].x - sb.corners[2].x) > 4.5))
                    continue;

                collidePair(sa, sb);
                collidePair(sb, sa);
            }
    }
    // semua tali disimulasikan serempak (langkah tetap 1/120 dtk) supaya tumbukan konsisten

    const H = 1 / 120;
    let worldAcc = 0;

    function worldStep(dt) {
        worldAcc += Math.min(dt, 0.034);

        let n = 0;

        while (worldAcc >= H && n < 3) {
            people.forEach(P => P.sim.integrate(H));

            for (let it = 0; it < 10; it++) {
                people.forEach(P => P.sim.relax());
                collideCards();
            }

            worldAcc -= H;
            n++;
        }

        const alpha = Math.min(1, worldAcc / H);

        people.forEach(P => {
            P.sim.state.alpha = alpha;
        });
    }
    // ---- input

    const raycaster = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hitPt = new THREE.Vector3();

    let dragging = null, lastWX = 0, downInfo = null, hovering = false;

    const cards = people.map(P => P.card);

    const setNdc = (cx, cy) => {
        const r = canvas.getBoundingClientRect();
        ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    };

    const worldAt = (cx, cy) => {
        setNdc(cx, cy);
        raycaster.setFromCamera(ndc, camera);
        return raycaster.ray.intersectPlane(plane, hitPt) ? { x: hitPt.x, y: hitPt.y } : null;
    };

    function hitCard(e) {
        if (!host.contains(e.target))
            return null;

        setNdc(e.clientX, e.clientY);
        raycaster.setFromCamera(ndc, camera);

        const hits = raycaster.intersectObjects(cards, true);

        if (!hits.length)
            return null;

        let o = hits[0].object;

        while (o && o.userData.idx === undefined)
            o = o.parent;

        const w = worldAt(e.clientX, e.clientY);

        const P = o && people[o.userData.idx];

        return P && P.on && !P.intro && w ? { P, x: hits[0].point.x, y: hits[0].point.y, w } : null;
    }

    const setCursor = s => {
        document.body.classList.toggle('cursor-grab', s === 'grab');
        document.body.classList.toggle('cursor-grabbing', s === 'grabbing');
    };

    let sheenStart = -100;

    const canInteract = () => started;

    const onDown = e => {
        if (!canInteract() || (e.pointerType === 'mouse' && e.button !== 0))
            return;

        const h = hitCard(e);

        if (!h)
            return;

        dragging = h.P;
        h.P.sim.grab(h.P.sim.nearestCorner(h.x, h.y), h.w.x, h.w.y);

        lastWX = h.w.x;
        downInfo = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 };

        setCursor('grabbing');
        e.preventDefault();
    };

    const onMove = e => {
        if (dragging) {
            const w = worldAt(e.clientX, e.clientY);

            if (w) {
                dragging.sim.moveGrab(w.x, w.y);
                lastWX = w.x;
            }

            if (downInfo)
                downInfo.moved = Math.max(downInfo.moved, Math.hypot(e.clientX - downInfo.x, e.clientY - downInfo.y));

            return;
        }

        if (e.pointerType !== 'mouse' || !canInteract())
            return;

        const over = !!hitCard(e);

        if (over !== hovering) {
            hovering = over;
            setCursor(over ? 'grab' : null);
        }
    };

    const onUp = () => {
        if (!dragging)
            return;

        const P = dragging;
        dragging = null;
        P.sim.release();

        setCursor(hovering ? 'grab' : null);

        const now = performance.now();

        downInfo = null;
        sheenStart = now / 1000;
    };

    const onTouchStart = e => {
        const t = e.touches[0];

        if (t && canInteract() && hitCard({ target: e.target, clientX: t.clientX, clientY: t.clientY }))
            e.preventDefault();
    };

    const onTouchMove = e => {
        if (dragging)
            e.preventDefault();
    };

    window.addEventListener('pointerdown', onDown, { passive: false });

    window.addEventListener('pointermove', onMove, { passive: true });

    window.addEventListener('pointerup', onUp);

    window.addEventListener('pointercancel', onUp);

    window.addEventListener('blur', onUp);

    window.addEventListener('touchstart', onTouchStart, { passive: false });

    window.addEventListener('touchmove', onTouchMove, { passive: false });

    const ro = new ResizeObserver(() => layout());
    ro.observe(host);
    // ---- loop

    let running = true, raf = 0, last = performance.now() / 1000, nextAuto = 1.8;

    function frame(ms) {
        if (!running)
            return;

        raf = requestAnimationFrame(frame);

        const now = ms / 1000, dt = Math.min(0.05, now - last || 0.016);
        last = now;

        const hostTop = host.getBoundingClientRect().top;

        if (started && (hostTop > innerHeight + 80 || hostTop + host.offsetHeight < -80))
            return; /* jeda saat di luar layar */

        people.forEach((P, i) => {
            if (!P.on && hostTop + (stack ? i * rowPx : 0) < innerHeight * 0.8) {
                started = true;
                activate(P, i, now);
            }
        });

        if (started)
            worldStep(dt);

        people.forEach(P => {
            if (P.intro) {
                P.intro.t += dt;

                const k = Math.max(0, Math.min(1, P.intro.t / P.intro.dur)), e = 1 - Math.pow(1 - k, 3);

                P.sim.setAnchor(P.ax, P.ay + ANCHOR_Y + PARK * (1 - e));

                if (k >= 1) {
                    P.intro = null;
                    sheenStart = now;
                    P.label.style.opacity = '1';
                }
            }

            const p = P.sim.pose();

            P.leanV = (P.leanV || 0) + (Math.max(-0.45, Math.min(0.45, p.vx * 0.05)) - (P.leanV || 0)) * Math.min(1, dt * 8);

            const lean = P.leanV;

            P.card.position.set(p.cx, p.cy, 0);
            P.card.rotation.z = p.angle;
            P.card.rotation.y = lean;

            P.shadowGroup.position.set(p.cx + SHADOW_DX, p.cy + SHADOW_DY, -0.3);
            P.shadowGroup.rotation.z = p.angle;
            P.shadowGroup.rotation.y = lean;

            updateStrap(P);
        });

        if (now > nextAuto && canInteract()) {
            sheenStart = now;
            nextAuto = now + 4.8;
        }

        const sk = (now - sheenStart) / 1.5;

        sheenUniforms.uT.value = sk >= 0 && sk <= 1 ? sk : -1;

        renderer.render(scene, camera);
    }

    raf = requestAnimationFrame(frame);

    return () => {
        running = false;
        cancelAnimationFrame(raf);
        ro.disconnect();

        window.removeEventListener('pointerdown', onDown);

        window.removeEventListener('pointermove', onMove);

        window.removeEventListener('pointerup', onUp);

        window.removeEventListener('pointercancel', onUp);

        window.removeEventListener('blur', onUp);

        window.removeEventListener('touchstart', onTouchStart);

        window.removeEventListener('touchmove', onTouchMove);

        setCursor(null);

        scene.traverse(o => {
            if (o.geometry)
                o.geometry.dispose();

            if (o.material)
                (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => {
                    if (m.map)
                        m.map.dispose();

                    m.dispose();
                });
        });

        renderer.dispose();
    };
}
