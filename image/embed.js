(function () {
function init(mount) {
const box = document.createElement('div');
box.className = 'robot-embed rm-' + mount.id;
box.innerHTML =
    '<canvas id="c" aria-label="3D model of a neon robot in a hoodie"></canvas>' +
    '<nav>' +
    '<div id="anims" class="row" aria-label="Animations"></div>' +
    '<div class="row">' +
    '<button id="follow" aria-pressed="true">Follow cursor</button>' +
    '<button id="spin" aria-pressed="false">360° spin</button>' +
    '<button id="reset">Reset</button>' +
    '<label>Speed <input id="speed" type="range" min="0.4" max="1.8" step="0.1" value="1"></label>' +
    '</div></nav>';
mount.appendChild(box);
const T = THREE,
    cv = box.querySelector('#c');
const renderer = new T.WebGLRenderer({
    canvas: cv,
    antialias: true,
    alpha: true
});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputEncoding = T.sRGBEncoding;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = .95;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(20, 1, 1, 200);


(() => {
    const e = new T.Scene();
    const g = new T.SphereGeometry(50, 32, 32),
        col = [],
        p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const h = p.getY(i) / 50;
        const c = new T.Color(h > 0 ? 0x2a1c8a : 0x2a0c55).lerp(new T.Color(h > 0 ? 0x6a55d0 : 0x5a1a80), h > 0 ? Math.pow(h, 1.5) : 1 + h);
        col.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    e.add(new T.Mesh(g, new T.MeshBasicMaterial({
        vertexColors: true,
        side: T.BackSide
    })));
    const panel = (w, h, x, y, z, i) => {
        const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({
            color: new T.Color(i, i, i),
            side: T.DoubleSide
        }));
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        e.add(m);
    };
    panel(20, 12, -14, 28, 24, .55);
    scene.environment = new T.PMREMGenerator(renderer).fromScene(e, .04).texture;
})();

scene.add(new T.HemisphereLight(0x5a4ae0, 0x3a0a60, .4));
const key = new T.DirectionalLight(0x9a90ff, .55);
key.position.set(-6, 14, 14);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, {
    left: -6,
    right: 6,
    top: 11,
    bottom: -3,
    near: 5,
    far: 45
});
key.shadow.bias = -.0008;
key.shadow.normalBias = .09;
key.shadow.radius = 4;
key.target.position.set(0, 4, 0);
scene.add(key, key.target);
const rimL = new T.DirectionalLight(0xe030ff, 1.7);
rimL.position.set(-12, 10, -7);
scene.add(rimL);
const rimR = new T.DirectionalLight(0x3560ff, 1.5);
rimR.position.set(12, 7, -6);
scene.add(rimR);

function tex(size, draw, rx, ry) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    draw(c.getContext('2d'), size);
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = 8;
    return t;
}
const knit = (diag) => (g, s) => {
    const d = g.createImageData(s, s);
    let r = 7;
    for (let y = 0; y < s; y++)
        for (let x = 0; x < s; x++) {
            r = (r * 16807) % 2147483647;
            const n = r / 2147483647;
            const v = 225 + (n - .5) * 55;
            const i = (y * s + x) * 4;
            d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
            d.data[i + 3] = 255;
        }
    g.putImageData(d, 0, 0);
};

const ribT = tex(256, knit(false), 1.3, 1.3),
    diagT = tex(256, knit(true), 1.3, 1.3);

function cloth(color, map, bump = .02) {
    return new T.MeshPhysicalMaterial({
        color,
        map,
        bumpMap: map,
        bumpScale: bump,
        roughness: .92,
        sheen: .2,
        sheenRoughness: .7,
        sheenColor: new T.Color(0x5a3cc0),
        envMapIntensity: .32,
        side: T.DoubleSide
    });
}
const hoodie = cloth(0x0b0b1a, ribT),
    pants = cloth(0x06060f, diagT, .02),
    cuffM = cloth(0x0a0a18, diagT, .025);
const std = (color, roughness, metalness = 0, o = {}) => new T.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    ...o
});
const visorM = new T.MeshPhysicalMaterial({
    color: 0x07080a,
    roughness: .42,
    metalness: .2,
    clearcoat: .45,
    clearcoatRoughness: .3,
    envMapIntensity: .55
});
const metal = std(0x0c0c18, .3, .85),
    joint = std(0x1c1a30, .35, .9),
    cord = new T.MeshBasicMaterial({
        color: 0xffdc28,
        toneMapped: false
    }),
    seam = std(0x24213f, .9);
const peach = std(0xc77459, .65, 0, {
        envMapIntensity: .35
    }),
    white = std(0xd9d2ca, .48, 0, {
        envMapIntensity: .7
    });


const sp = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);

function mesh(geo, mat, parent) {
    const m = new T.Mesh(geo, mat);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
}

function surface(nu, nv, f) {
    const pos = [],
        uv = [],
        idx = [];
    for (let j = 0; j <= nv; j++)
        for (let i = 0; i <= nu; i++) {
            const r = f(i / nu, j / nv);
            pos.push(r[0], r[1], r[2]);
            uv.push(r[3] ?? i / nu, r[4] ?? j / nv);
        }
    for (let j = 0; j < nv; j++)
        for (let i = 0; i < nu; i++) {
            const a = j * (nu + 1) + i,
                b = a + 1,
                c = a + nu + 1,
                d = c + 1;
            idx.push(a, b, d, a, d, c);
        }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals(); {
        const n = g.attributes.normal;
        let cx = 0,
            cy = 0,
            cz = 0,
            d = 0;
        const N = pos.length / 3;
        for (let i = 0; i < N; i++) {
            cx += pos[i * 3];
            cy += pos[i * 3 + 1];
            cz += pos[i * 3 + 2];
        }
        for (let i = 0; i < N; i++) d += n.getX(i) * (pos[i * 3] - cx / N) + n.getY(i) * (pos[i * 3 + 1] - cy / N) + n.getZ(i) * (pos[i * 3 + 2] - cz / N);
        if (d < 0) {
            for (let k = 0; k < idx.length; k += 3) {
                const t = idx[k + 1];
                idx[k + 1] = idx[k + 2];
                idx[k + 2] = t;
            }
            g.setIndex(idx);
            g.computeVertexNormals();
        }
    }

    const n = g.attributes.normal;
    for (let j = 0; j <= nv; j++) {
        const a = j * (nu + 1),
            b = a + nu;
        if (Math.hypot(pos[a * 3] - pos[b * 3], pos[a * 3 + 1] - pos[b * 3 + 1], pos[a * 3 + 2] - pos[b * 3 + 2]) < 1e-3) {
            const v = new T.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
            n.setXYZ(a, v.x, v.y, v.z);
            n.setXYZ(b, v.x, v.y, v.z);
        }
    }
    return g;
}
const curve = pts => new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'centripetal');
const tube = (pts, r, mat, parent, closed = false) => {
    const c = curve(pts);
    c.closed = closed;
    return mesh(new T.TubeGeometry(c, 80, r, 12, closed), mat, parent);
};

function softTube(pts, radius, mat, parent, nu = 96, nv = 96) {
    const c = curve(pts),
        fr = c.computeFrenetFrames(nv, false),
        len = c.getLength();
    return mesh(surface(nu, nv, (u, v) => {
        const i = Math.round(v * nv),
            p = c.getPointAt(v),
            a = u * Math.PI * 2,
            r = radius(v, a);
        const d = fr.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i], Math.sin(a));
        p.addScaledVector(d, r);
        return [p.x, p.y, p.z, u * 6, v * len];
    }), mat, parent);
}

function profile(rows) {
    return t => {
        const n = rows.length - 1,
            s = Math.min(t * n, n - 1e-6),
            i = Math.floor(s),
            f = s - i;
        const P = k => rows[Math.max(0, Math.min(n, k))];
        return P(i).map((_, k) => {
            const a = P(i - 1)[k],
                b = P(i)[k],
                c = P(i + 1)[k],
                d = P(i + 2)[k];
            return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f);
        });
    };
}
const gauss = (x, m, s) => Math.exp(-(((x - m) / s) ** 2));

const hero = new T.Group();
scene.add(hero);


const head = new T.Group();
head.position.set(0.1, 7.0, 0.5);
head.scale.setScalar(.975);
head.rotation.set(0, .03, -.08, 'YXZ');
hero.add(head);

const brow = (y, z, s, d = .6) => {
    const f = Math.max(0, Math.min(1, (z + .5) / 1.5)),
        k = Math.pow(Math.max(0, s), 2) * f;
    return [y - d * k, z + .38 * k];
};
const hoodP = profile([[-.3, 1.7, 1.5, -.36], [.45, 1.93, 1.68, -.36], [1.0, 1.98, 1.73, -.36], [1.22, 2.02, 1.78, -.34], [1.32, 2.11, 1.89, -.29], [1.22, 2.2, 2.0, -.22], [1.0, 2.22, 2.02, -.18], [.93, 2.26, 2.07, -.15], [.35, 2.34, 2.14, -.04], [-.45, 2.3, 2.1, .02], [-1.2, 2.02, 1.86, .06], [-1.78, 1.45, 1.38, 0], [-2.05, .75, .75, -.1], [-2.12, .02, .02, -.15]]);
mesh(surface(160, 110, (u, v) => {
    const a = u * Math.PI * 2,
        [z, w, h, cy] = hoodP(v),
        c = Math.cos(a),
        s = Math.sin(a);
    let x = w * sp(c, 2 / 2.75),
        y = cy + h * sp(s, 2 / (s > 0 ? 2.5 : 3.2));
    const outer = Math.max(0, Math.min(1, (v - .3) / .3));
    const tip = outer * gauss(a, Math.PI / 2, .55) * gauss(z, -.95, .65);
    y += .7 * tip;
    const zz = z - .3 * tip;
    y += outer * .12 * gauss(a, Math.PI / 2, .8) * gauss(z, .1, 1.0);
    y -= outer * .07 * gauss(z, .55, .13) * Math.max(0, s);
    if (s < 0 && v > .5) x *= 1 - .09 * s * s;
    const [by, bz] = brow(y, zz, s, .6 - .28 * Math.max(0, Math.min(1, (v - .3) / .3)));
    return [x, by, bz, u * 13, v * 7];
}), hoodie, head);

tube([...Array(48)].map((_, i) => {
    const a = i / 48 * Math.PI * 2,
        c = Math.cos(a),
        s = Math.sin(a);
    const [by, bz] = brow(-.16 + 2.045 * sp(s, 2 / (s > 0 ? 2.5 : 3.2)), .95, s, .42);
    return [2.235 * sp(c, 2 / 2.75), by + (s > 0 ? .01 : 0), bz + .01];
}), .022, seam, head, true);


const VA = 1.93,
    VB = 1.65,
    VC = 1.34,
    VY = -.37,
    VZ = .02;
const visor = mesh(surface(128, 96, (u, v) => {
    const a = u * Math.PI * 2,
        b = (v - .5) * Math.PI,
        cb = sp(Math.cos(b), 2 / 3.2);
    return [VA * cb * sp(Math.cos(a), 2 / 3.8), VY + VB * sp(Math.sin(b), 2 / 3.8), VZ - VC * cb * sp(Math.sin(a), 2 / 3.8)];
}), visorM, head);

function front(x, y, lift = 0) {
    const xn = Math.pow(Math.abs(x / VA), 3.8),
        yn = Math.pow(Math.abs((y - VY) / VB), 3.8);
    const p = Math.pow(Math.max(0, 1 - yn), 3.8 / 3.2) - xn;
    return VZ + VC * Math.pow(Math.max(0, p), 1 / 3.8) + lift;
}

tube([...Array(64)].map((_, i) => {
    const a = i / 64 * Math.PI * 2,
        x = 1.6 * sp(Math.cos(a), 2 / 5),
        y = VY - .04 + 1.32 * sp(Math.sin(a), 2 / 5);
    return [x, y, front(x, y, .004)];
}), .012, std(0x3a2f20, .3, .7), head, true);

const glowTex = tex(128, (g, s) => {
    const r = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,220,40,.8)');
    r.addColorStop(.35, 'rgba(255,190,20,.25)');
    r.addColorStop(1, 'rgba(255,170,0,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, s, s);
}, 1, 1);
const eyeM = new T.MeshBasicMaterial({
        color: 0xfff04a,
        toneMapped: false,
        side: T.DoubleSide
    }),
    eyeEdge = new T.MeshBasicMaterial({
        color: 0xffc400,
        toneMapped: false,
        side: T.DoubleSide
    });
const eyes = [[-.78, -.18], [.78, -.18]].map(([ex, ey]) => {
    const g = new T.Group();
    g.position.y = ey;
    head.add(g);
    const patch = (w, h, lift, mat) => mesh(surface(48, 16, (u, v) => {
        const a = u * Math.PI * 2,
            x = ex + v * w * sp(Math.cos(a), .45),
            y = v * h * sp(Math.sin(a), .45);
        return [x, y, front(x, y + ey, lift)];
    }), mat, g);
    patch(.27, .45, .02, eyeEdge).castShadow = false;
    patch(.22, .4, .032, eyeM).castShadow = false;
    const s = new T.Sprite(new T.SpriteMaterial({
        map: glowTex,
        blending: T.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        opacity: .55
    }));
    s.scale.set(1.6, 2.1, 1);
    s.position.set(ex, 0, front(ex, ey, .12));
    g.add(s);
    const l = new T.PointLight(0xffc61a, .5, 1.8);
    l.position.set(ex, 0, front(ex, ey, .3));
    g.add(l);
    return g;
});


const body = new T.Group();
body.rotation.y = 0;
hero.add(body);
mesh(new T.CylinderGeometry(.55, .62, .7, 32), metal, body).position.set(0, 5.15, 0);

const torsoP = profile([[2.16, 1.34, 1.12], [2.45, 1.42, 1.2], [2.95, 1.37, 1.17], [3.65, 1.3, 1.1], [4.35, 1.2, 1.0], [4.85, 1.02, .86], [5.15, .72, .66]]);
const torsoAt = y => {
    let lo = 0,
        hi = 1;
    for (let i = 0; i < 20; i++) {
        const m = (lo + hi) / 2;
        torsoP(m)[0] < y ? lo = m : hi = m;
    }
    return torsoP(lo);
};
const zF = (x, y, lift = 0) => {
    const [, w, d] = torsoAt(y);
    return d * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x / w), 2.5)), 1 / 2.5) + lift;
};
mesh(surface(160, 90, (u, v) => {
    const a = u * Math.PI * 2,
        [y, w, d] = torsoP(v),
        c = Math.cos(a),
        s = Math.sin(a);
    const f = 1 + .022 * Math.sin(a * 5 + y * 4) * gauss(y, 2.8, .5) + .015 * Math.sin(y * 11 + c * 3) * gauss(y, 3.1, .7);
    return [w * f * sp(c, .8), y, d * f * sp(s, .8), u * 8, y];
}), hoodie, body);

function rib(y0, y1, w, d, parent, x = 0, z = 0) {
    mesh(surface(360, 14, (u, v) => {
        const a = u * Math.PI * 2,
            b = (1 - Math.pow(Math.abs(v * 2 - 1), 6)) * .05 + Math.sin(a * 76) * .018;
        return [x + (w + b) * sp(Math.cos(a), .8), y0 + (y1 - y0) * v, z + (d + b) * sp(Math.sin(a), .8), u * 8, v * (y1 - y0)];
    }), hoodie, parent);
}
rib(1.86, 2.25, 1.31, 1.1, body);

const pocketP = profile([[2.27, -.98, .98], [2.65, -.95, .95], [3.0, -.8, .8], [3.28, -.65, .65]]);
const pk = (u, v, l) => {
    const [y, a, b] = pocketP(v), x = a + (b - a) * u, edge = Math.min(1, Math.min(u, 1 - u, v + .05, 1 - v) * 9);
    return [x, y, zF(x, y, .03 + l * Math.sqrt(Math.max(0, edge)))];
};
mesh(surface(48, 32, (u, v) => {
    const p = pk(u, v, .13);
    return [...p, p[0], p[1]];
}), hoodie, body);
const edge = [];
for (let i = 0; i <= 8; i++) edge.push(pk(0, i / 8, .035));
for (let i = 1; i < 8; i++) edge.push(pk(i / 8, 1, .035));
for (let i = 8; i >= 0; i--) edge.push(pk(1, i / 8, .035));
tube(edge, .022, seam, body);

for (const sd of [-1, 1]) {
    const pts = [[.34, 4.9], [.4, 4.4], [.47, 3.85], [.5, 3.4]].map(([x, y], i) => [sd * x, y, zF(sd * x, Math.min(y, 4.85), i ? .17 : .25)]);
    tube(pts, .05, cord, body);
    const e = pts[3];
    mesh(new T.CapsuleGeometry(.075, .2, 4, 12), cord, body).position.set(e[0], e[1] - .1, e[2]);
    mesh(new T.TorusGeometry(.085, .03, 8, 24), cord, body).position.set(pts[0][0], pts[0][1] + .05, pts[0][2] - .02);
    const l = new T.PointLight(0xffc61a, .55, 1.6);
    l.position.set(sd * .45, 4.0, zF(.45, 4.0, .45));
    body.add(l);
}

softTube([[0, 5.1, .9], [-.8, 5.16, .55], [-.98, 5.3, -.25], [0, 5.45, -.82], [.98, 5.3, -.25], [.8, 5.16, .55], [0, 5.1, .9]], t => .2 + .06 * Math.sin(t * Math.PI), hoodie, body, 32, 100);


const capsule = (a, b, r, mat, parent) => {
    const A = new T.Vector3(...a),
        B = new T.Vector3(...b),
        d = B.clone().sub(A);
    const m = mesh(new T.CapsuleGeometry(r, d.length(), 4, 12), mat, parent);
    m.position.copy(A).addScaledVector(d, .5);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
    return m;
};
const ball = (p, r, mat, parent) => mesh(new T.SphereGeometry(r, 14, 10), mat, parent).position.set(...p);

function hand(side) {
    const h = new T.Group();
    mesh(new T.CylinderGeometry(.27, .24, .28, 28), metal, h).position.y = -.1;
    mesh(new T.TorusGeometry(.255, .035, 10, 32), joint, h).rotation.x = Math.PI / 2;
    const plate = (w, ht, d, x, y, z, mat, p = h) => {
        const g = new T.BoxGeometry(w, ht, d, 6, 6, 6),
            q = g.attributes.position,
            V = new T.Vector3(),
            C = new T.Vector3(),
            b = Math.min(w, ht, d) * .3;
        for (let i = 0; i < q.count; i++) {
            V.fromBufferAttribute(q, i);
            C.set(Math.max(b - w / 2, Math.min(w / 2 - b, V.x)), Math.max(b - ht / 2, Math.min(ht / 2 - b, V.y)), Math.max(b - d / 2, Math.min(d / 2 - b, V.z)));
            V.sub(C).setLength(b).add(C);
            q.setXYZ(i, V.x, V.y, V.z);
        }
        g.computeVertexNormals();
        mesh(g, mat, p).position.set(x, y, z);
    };
    plate(.48, .32, .26, 0, -.38, 0, metal);
    plate(.36, .2, .07, 0, -.35, .15, joint);
    plate(.26, .11, .05, 0, -.36, .19, metal);
    for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * .128,
            L = i === 0 || i === 3 ? .9 : 1;
        const p = [[x, -.54, .04], [x * 1.06, -.54 - .17 * L, .12], [x * 1.06, -.54 - .27 * L, .05], [x * 1.02, -.54 - .24 * L, -.07]];
        for (let k = 0; k < 3; k++) {
            ball(p[k], .062, joint, h);
            capsule(p[k], p[k + 1], .063 - k * .006, metal, h);
        }
        plate(.11, .09, .11, x, -.54, .07, metal);
    }
    const s = -side,
        t = [[s * .2, -.3, .07], [s * .36, -.47, .16], [s * .37, -.66, .19]];
    ball(t[0], .085, joint, h);
    capsule(t[0], t[1], .07, metal, h);
    ball(t[1], .068, joint, h);
    capsule(t[1], t[2], .056, metal, h);
    return h;
}


function arm(side) {
    const sx = side * .96,
        sy = 4.5,
        g = new T.Group();
    g.position.set(sx, sy, -.05);
    body.add(g);
    const k = 1,
        pts = [[-side * .12, .12, 0], [side * .42 * k, -.45, .02], [side * .69 * k, -1.12, .08], [side * .76 * k, -1.93, .17]];
    const rp = profile([[.34], [.4], [.45], [.49], [.53], [.59], [.64], [.61], [.43]]);
    softTube(pts, (t, a) => rp(t)[0] + .035 * Math.sin(t * 34 + Math.sin(a * 2) * 1.7) * gauss(t, .8, .15) + .02 * Math.sin(a * 3 + t * 9) * gauss(t, .45, .3), hoodie, g, 96, 120);
    const cx = side * .73 * k;
    softTube([[cx, -1.88, .17], [cx * 1.01, -2.09, .19], [cx * 1.01, -2.3, .2]], (t, a) => .45 + Math.sin(a * 42) * .017 + .03 * Math.sin(t * Math.PI) - .05 * t, hoodie, g, 336, 16);
    const h = hand(side);
    h.position.set(cx, -2.08, .2);
    h.scale.setScalar(1.1);
    h.rotation.set(-.2, side * .55, side * .12);
    g.add(h);
    return g;
}
const armL = arm(-1),
    armR = arm(1);


const legMeshes = [-.68, .68].map(x => softTube([[x * .8, 2.3, 0], [x * .95, 1.75, 0], [x, .95, 0]], (t, a) => .56 + .035 * Math.sin(t * 30 + a * 2) * gauss(t, .82, .2) + .05 * gauss(t, .85, .2), pants, body, 72, 48));
const neon = new T.MeshBasicMaterial({
    color: 0x35d8ff,
    toneMapped: false
});
const upperM = std(0x0d0c2c, .62, .15, {
        envMapIntensity: .45
    }),
    soleM = std(0x151238, .65, .1, {
        envMapIntensity: .45
    }),
    laceM = std(0x07061a, .7);

function slab(rx, rz, y, h, bev, mat, parent) {
    const s = new T.Shape();
    for (let i = 0; i <= 80; i++) {
        const a = i / 80 * Math.PI * 2,
            x = (rx - bev) * sp(Math.cos(a), .75),
            z = (rz - bev) * sp(Math.sin(a), .8);
        i ? s.lineTo(x, z) : s.moveTo(x, z);
    }
    const m = mesh(new T.ExtrudeGeometry(s, {
        depth: h - 2 * bev,
        bevelThickness: bev,
        bevelSize: bev,
        bevelSegments: 6,
        curveSegments: 40
    }), mat, parent);
    m.rotation.x = -Math.PI / 2;
    m.position.y = y + bev;
    return m;
}
const DOMES = [[-.2, .32, .64, .8, .58], [.3, .32, .62, .5, .57]];

function dome([cx, cy, rx, ry, rz], parent) {
    return mesh(surface(72, 32, (u, v) => {
        const a = u * Math.PI * 2,
            b = v * Math.PI / 2,
            c = sp(Math.cos(b), .75);
        return [cx + rx * c * sp(Math.cos(a), .82), cy + ry * sp(Math.sin(b), .85), -rz * c * sp(Math.sin(a), .82)];
    }), upperM, parent);
}

const sideZ = (x, y) => Math.max(0, ...DOMES.map(([cx, cy, rx, ry, rz]) => {
    const q = (y - cy) / ry;
    if (q < 0 || q >= 1) return 0;
    const sb = Math.pow(q, 1 / .85),
        c = Math.pow(Math.sqrt(1 - sb * sb), .75),
        xn = Math.abs(x - cx) / (rx * c);
    if (xn >= 1) return 0;
    const ca = Math.pow(xn, 1 / .82);
    return rz * c * Math.pow(Math.sqrt(1 - ca * ca), .82);
}));
const topY = (x, z = 0) => {
    let y = .32;
    for (let t = .32; t < 1.2; t += .005)
        if (sideZ(x, t) > Math.abs(z)) y = t;
    return y;
};
const line = (pts, r, mat, parent) => {
    const path = new T.CurvePath();
    for (let i = 1; i < pts.length; i++) path.add(new T.LineCurve3(new T.Vector3(...pts[i - 1]), new T.Vector3(...pts[i])));
    mesh(new T.TubeGeometry(path, pts.length * 4, r, 8, false), mat, parent).castShadow = false;
};
const between = (a, b, n = 10) => [...Array(n + 1)].map((_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);

function shoe(sd) {
    const g = new T.Group();
    g.position.set(sd * .8, 0, .22);
    g.rotation.y = -Math.PI / 2 + sd * .42;
    hero.add(g);
    slab(.95, .66, 0, .2, .08, soleM, g);
    slab(.92, .63, .17, .18, .06, upperM, g);
    tube([...Array(80)].map((_, i) => {
        const a = i / 80 * Math.PI * 2;
        return [.945 * sp(Math.cos(a), .75), .2, .655 * sp(Math.sin(a), .8)];
    }), .022, neon, g, true).castShadow = false;
    DOMES.forEach(d => dome(d, g));

    const corners = [[-.5, .62], [-.18, .86], [.14, .62], [-.18, .4]],
        path = corners.flatMap((c, i) => between(c, corners[(i + 1) % 4]));
    for (const k of [-1, 1]) {
        line(path.map(([x, y]) => [x, y, k * (sideZ(x, y) + .012)]), .024, neon, g);
        line(between([.14, .55], [.74, .48], 16).map(([x, y]) => [x, y, k * (sideZ(x, y) + .012)]), .018, neon, g);
    }

    for (const x of [.3, .46, .62]) {
        line([...Array(17)].map((_, i) => {
            const z = (i / 16 - .5) * .62;
            return [x, topY(x, z) + .025, z];
        }), .045, laceM, g);
    }

    const t = new T.Group();
    t.position.set(.34, 1.14, 0);
    t.rotation.z = .32;
    g.add(t);
    const tongue = mesh(new T.CylinderGeometry(.3, .33, .16, 32), upperM, t);
    tongue.rotation.z = Math.PI / 2;
    tongue.scale.x = 1.05;
    line([...Array(41)].map((_, i) => {
        const a = i / 40 * Math.PI * 2;
        return [.095, .12 * sp(Math.sin(a), .5), .21 * sp(Math.cos(a), .5)];
    }), .03, neon, t);
    const l = new T.PointLight(0x2ab8ff, .6, 1.7);
    l.position.set(.3, .7, sd * .85);
    g.add(l);
    return g;
}
const shoes = [shoe(-1), shoe(1)];


const upper = new T.Group();
upper.position.y = 2.2;
hero.add(upper);
const legs = [-.68, .68].map((x, i) => {
    const g = new T.Group();
    g.position.set(x, 2.2, 0);
    hero.add(g);
    hero.updateMatrixWorld(true);
    g.attach(legMeshes[i]);
    g.attach(shoes[i]);
    return g;
});
upper.attach(body);
upper.attach(head);
const headY = head.position.y;


const floor = mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({
    opacity: .3
}), scene);
floor.rotation.x = -Math.PI / 2;
floor.castShadow = false;
floor.position.y = -.01;
const blobT = tex(256, (g, s) => {
    const r = g.createRadialGradient(128, 128, 20, 128, 128, 128);
    r.addColorStop(0, 'rgba(5,0,25,.7)');
    r.addColorStop(1, 'rgba(5,0,25,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, s, s);
}, 1, 1);
const blob = new T.Mesh(new T.PlaneGeometry(5.6, 3.4), new T.MeshBasicMaterial({
    map: blobT,
    transparent: true,
    depthWrite: false
}));
blob.rotation.x = -Math.PI / 2;
blob.position.set(0, 0, .3);
scene.add(blob);


const arcEye = (ex, ey, pts) => {
    const q = pts.map(([x, y]) => [ex + x, ey + y, front(ex + x, ey + y, .05)]);
    const m = tube(q, .055, eyeM, head);
    m.castShadow = false;
    m.visible = false;
    return m;
};
const E = [
  [-.78, -.18],
  [.78, -.18]
];
const moods = {
    happy: E.map(([x, y]) => arcEye(x, y, [
    [-.27, -.1],
    [-.13, .11],
    [0, .17],
    [.13, .11],
    [.27, -.1]
  ])),
    sleep: E.map(([x, y]) => arcEye(x, y, [
    [-.27, .02],
    [-.13, -.07],
    [0, -.1],
    [.13, -.07],
    [.27, .02]
  ])),
    sad: E.map(([x, y], i) => arcEye(x, y, [
    [-.25, i ? .08 : -.12],
    [0, -.02],
    [.25, i ? -.12 : .08]
  ]))
};
const zTex = tex(128, (g) => {
    g.font = '700 90px system-ui';
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('z', 64, 64);
}, 1, 1);
const zs = [0, 1, 2].map(() => {
    const m = new T.Sprite(new T.SpriteMaterial({
        map: zTex,
        transparent: true,
        depthWrite: false
    }));
    m.visible = false;
    scene.add(m);
    return m;
});


const {
    sin,
    cos,
    abs,
    min,
    max,
    PI
} = Math;
const ease = k => {
    k = max(0, min(1, k));
    return k * k * (3 - 2 * k);
};
const span = (t, a, b) => ease((t - a) / (b - a));
const rest = () => ({
    y: 0,
    sq: 1,
    lean: 0,
    sway: 0,
    twist: 0,
    hx: 0,
    hy: 0,
    hz: 0,
    lz: 0,
    lx: 0,
    rz: 0,
    rx: 0,
    ry: 0,
    llx: 0,
    rlx: 0,
    turn: 0,
    eye: 1
});
const ANIMS = {
    idle: {
        label: 'Idle',
        f(t, p) {
            const b = sin(t * 1.8);
            p.sq = 1 + b * .006;
            p.lz = -b * .02;
            p.rz = b * .02;
            const c = t % 9;
            p.hy += -.55 * span(c, 3, 3.6) * (1 - span(c, 5, 5.6)) + .25 * span(c, 6.4, 7) * (1 - span(c, 7.8, 8.4));
            p.hz += .05 * sin(t * .7);
        }
    },
    walk: {
        label: 'Walk',
        f(t, p) {
            const w = t * 6.2,
                a = sin(w);
            p.llx = -a * .42;
            p.rlx = a * .42;
            p.lx = a * .45;
            p.rx = -a * .45;
            p.y = abs(cos(w)) * .1;
            p.sway = a * .045;
            p.twist = a * .07;
            p.lean = .05;
            p.hz += -a * .04;
            p.hy = 0;
        }
    },
    run: {
        label: 'Run',
        f(t, p) {
            const w = t * 10.5,
                a = sin(w);
            p.llx = -a * .8;
            p.rlx = a * .8;
            p.lx = a * 1.05 - .15;
            p.rx = -a * 1.05 - .15;
            p.lz = -.25;
            p.rz = .25;
            p.y = abs(cos(w)) * .32;
            p.lean = .22;
            p.hx = -.12;
            p.twist = a * .1;
            p.hy = 0;
            p.sq = 1 + abs(cos(w)) * .025 - .015;
        }
    },
    jump: {
        label: 'Jump',
        once: 1.7,
        f(t, p) {
            const crouch = span(t, 0, .25) * (1 - span(t, .25, .35)),
                air = max(0, min(1, (t - .3) / .75)),
                land = span(t, 1.02, 1.12) * (1 - span(t, 1.12, 1.45));
            p.y = 4 * .9 * air * (1 - air);
            p.sq = 1 - .14 * crouch + .08 * sin(PI * air) - .16 * land;
            const up = span(t, .25, .5) * (1 - span(t, .85, 1.2));
            p.lz = -1.5 * up;
            p.rz = 1.5 * up;
            p.lx = p.rx = .4 * crouch;
            p.llx = p.rlx = -.25 * sin(PI * air);
            p.hx = .16 * crouch - .18 * up + .14 * land;
        }
    },
    wave: {
        label: 'Wave',
        once: 2.8,
        mood: 'happy',
        f(t, p) {
            const k = span(t, 0, .45) * (1 - span(t, 2.3, 2.8));
            p.rz = k * (1.3 + sin(t * 11) * .3);
            p.rx = -.1 * k;
            p.ry = -.45 * k;
            p.hz += .14 * k;
            p.hy = -.2 * k;
            p.sway = -.05 * k;
            p.lz = -.08 * k;
        }
    },
    cheer: {
        label: 'Cheer',
        mood: 'happy',
        f(t, p) {
            const w = t * 7,
                h = abs(sin(w));
            p.y = h * .55;
            p.sq = 1 - .09 * (1 - span(h, 0, .45)) + .03 * h;
            p.lz = -1.9 - sin(t * 14) * .18;
            p.rz = 1.9 + sin(t * 14) * .18;
            p.hx = -.14;
            p.hz += sin(w) * .08;
            p.llx = p.rlx = -h * .12;
        }
    },
    dance: {
        label: 'Dance',
        mood: 'happy',
        f(t, p) {
            const w = t * 5.4,
                a = sin(w);
            p.sway = a * .14;
            p.twist = sin(w * .5) * .35;
            p.y = abs(cos(w)) * .18;
            p.sq = 1 - .035 * abs(a);
            p.lz = -.5 - max(0, a) * 1.3;
            p.rz = .5 + max(0, -a) * 1.3;
            p.lx = -max(0, a) * .5;
            p.rx = -max(0, -a) * .5;
            p.hz = -a * .16;
            p.hy = sin(w * .5) * .25;
            p.llx = -max(0, a) * .28;
            p.rlx = -max(0, -a) * .28;
        }
    },
    sad: {
        label: 'Sad',
        mood: 'sad',
        f(t, p) {
            const sigh = sin(t * 1.3);
            p.lean = .14 + sigh * .015;
            p.hx = .1 + sigh * .03;
            p.hy = sin(t * .6) * .12;
            p.lz = .15;
            p.rz = -.05;
            p.lx = p.rx = -.12;
            p.sq = .975 + sigh * .008;
        }
    },
    wow: {
        label: 'Wow',
        once: 2.2,
        f(t, p) {
            const k = span(t, 0, .14) * (1 - span(t, 1.6, 2.2)),
                hop = max(0, sin(PI * min(1, t / .34)));
            p.y = hop * .3;
            p.lean = -.12 * k;
            p.hx = -.14 * k;
            p.lz = -.75 * k;
            p.rz = .75 * k;
            p.lx = p.rx = -.35 * k;
            p.eye = 1 + .35 * k;
            p.hz += sin(t * 30) * .02 * k;
        }
    },
    sleep: {
        label: 'Sleep',
        mood: 'sleep',
        f(t, p) {
            const b = sin(t * 1.4);
            p.sq = .97 + b * .018;
            p.lean = .1 + b * .02;
            p.hx = .26 + b * .04;
            p.hz = -.12;
            p.hy = 0;
            p.lz = -b * .015;
            p.rz = b * .015;
        }
    },
};


let yaw = 0,
    pitch = 0,
    zoom = 1,
    drag = null,
    follow = true,
    spin = false,
    blinkAt = 1.8,
    blinkT = -1,
    mx = 0,
    my = 0,
    time = 0;

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let cur = 'idle',
    animT = 0,
    fade = 1,
    from = rest(),
    pose = rest(),
    speed = 1;
const $ = id => box.querySelector('#' + id);

function play(name) {
    from = {
        ...pose
    };
    cur = name;
    animT = 0;
    fade = 0;
    box.querySelectorAll('[data-a]').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === name));
}
const keys = Object.keys(ANIMS);
keys.forEach(k => {
    const b = document.createElement('button');
    b.dataset.a = k;
    b.textContent = ANIMS[k].label;
    b.setAttribute('aria-pressed', k === cur);
    b.onclick = () => play(k);
    $('anims').appendChild(b);
});
let hot = false;
box.addEventListener('pointerenter', () => hot = true);
box.addEventListener('pointerleave', () => hot = false);
addEventListener('keydown', e => {
    if (!hot) return;
    const i = '1234567890'.indexOf(e.key);
    if (e.key && i >= 0 && keys[i]) play(keys[i]);
});
cv.onpointerdown = e => {
    drag = [e.clientX, e.clientY];
    cv.setPointerCapture(e.pointerId);
};
cv.onpointerup = cv.onpointercancel = () => drag = null;
addEventListener('pointermove', e => {
    mx = e.clientX / innerWidth * 2 - 1;
    my = e.clientY / innerHeight * 2 - 1;
    if (!drag) return;
    yaw -= (e.clientX - drag[0]) * .008;
    pitch = max(-.12, min(.6, pitch + (e.clientY - drag[1]) * .005));
    drag = [e.clientX, e.clientY];
});
cv.addEventListener('wheel', e => {
    e.preventDefault();
    zoom = max(.45, min(1.8, zoom * (1 + e.deltaY * .001)));
}, {
    passive: false
});
const toggle = (id, fn) => $(id).onclick = () => $(id).setAttribute('aria-pressed', fn());
toggle('follow', () => follow = !follow);
toggle('spin', () => spin = !spin);
$('speed').oninput = e => speed = +e.target.value;
$('reset').onclick = () => {
    yaw = pitch = 0;
    zoom = 1;
    spin = follow = false;
  ['spin', 'follow'].forEach(i => $(i).setAttribute('aria-pressed', false));
    play('idle');
};

function resize() {
    const w = cv.clientWidth,
        h = cv.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();
let followW = 0;

function step(dt) {
    time += dt;
    if (spin) yaw += dt * .6;
    animT += dt * speed;
    fade = min(1, fade + dt / .35);
    let A = ANIMS[cur];
    if (A.once && animT >= A.once) {
        play('idle');
        A = ANIMS.idle;
    }
    const target = rest();
    if (!(still && cur === 'idle')) A.f(animT, target);
    const k = ease(fade);
    for (const n in pose) pose[n] = from[n] + (target[n] - from[n]) * k;
    const P = pose;
    hero.position.y = P.y;
    const wide = 1 / Math.sqrt(P.sq);
    hero.scale.set(wide, P.sq, wide);
    upper.rotation.set(P.lean, P.twist, P.sway);
    followW += ((follow ? 1 : 0) - followW) * min(1, dt * 6);
    head.position.y = headY + (still ? 0 : sin(time * 1.8) * .02);
    head.rotation.set(P.hx + followW * my * .22, P.hy + followW * (mx * .6 - P.hy), P.hz);
    armL.rotation.set(P.lx, 0, P.lz);
    armR.rotation.set(P.rx, P.ry, P.rz);
    legs[0].rotation.x = P.llx;
    legs[1].rotation.x = P.rlx;
    if (!still && time > blinkAt) {
        blinkT = 0;
        blinkAt = time + 2.5 + Math.random() * 3;
    }
    let lid = 1;
    if (blinkT >= 0) {
        blinkT += dt;
        lid = max(.08, abs(blinkT - .09) / .09);
        if (blinkT > .18) {
            blinkT = -1;
            lid = 1;
        }
    }
    const mood = A.mood;
    eyes.forEach(e => {
        e.visible = !mood;
        e.scale.y = lid * (cur === 'wow' ? 1 : 1);
        const y0 = e.userData.y ?? (e.userData.y = e.position.y);
        e.position.y = y0;
        e.scale.y = lid * P.eye;
    });
    for (const n in moods) moods[n].forEach(m => m.visible = n === mood);
    zs.forEach((z, i) => {
        z.visible = cur === 'sleep' && fade > .9;
        const c = (time * .35 + i / 3) % 1;
        z.position.set(2.1 + c * 1.3 + sin(c * 9) * .15, 7.6 + c * 2.4, 1);
        z.scale.setScalar(.35 + c * .6);
        z.material.opacity = sin(PI * c);
    });
    blob.material.opacity = max(.25, 1 - P.y * .45);
    blob.scale.setScalar(max(.6, 1 - P.y * .18));
    const fit = max(1, (736 / 1105) / camera.aspect),
        R = 34 * zoom * fit;
    camera.position.set(sin(yaw) * cos(pitch) * R, 4.2 + sin(pitch) * R, cos(yaw) * cos(pitch) * R);
    camera.lookAt(0, 4.85 - (1 - min(1, zoom)) * .2, 0);
    renderer.render(scene, camera);
}

const q = new URLSearchParams(location.search);
if (q.get('pose')) {
    play(q.get('pose'));
    fade = 1;
    animT = +q.get('t');
    blinkAt = 1e9;
    step(0);
    step(0);
} else {
    const clock = new T.Clock();
    let onScreen = true;
    new IntersectionObserver(en => onScreen = en[0].isIntersecting, {
        rootMargin: '200px'
    }).observe(box);
    (function loop() {
        const d = clock.getDelta();
        if (onScreen) step(min(d, .05));
        requestAnimationFrame(loop);
    })();
}
}

let tries = 0;
function boot() {
    document.querySelectorAll('[id^="robot-mount"]').forEach(m => {
        if (!m.querySelector('.robot-embed')) init(m);
    });
    const mounts = document.querySelectorAll('[id^="robot-mount"]');
    const pending = mounts.length === 0 || [...mounts].some(m => !m.querySelector('.robot-embed'));
    if (pending && ++tries < 4500) setTimeout(boot, 800);
}
if (window.THREE) boot();
else {
    const t0 = Date.now();
    const w = setInterval(() => {
        if (window.THREE) {
            clearInterval(w);
            boot();
        } else if (Date.now() - t0 > 20000) clearInterval(w);
    }, 200);
}
})();
