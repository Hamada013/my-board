/* Sounds. BoardSound.put(name): the sound of a token going in, made here (no files). BoardSound.word(id): a recorded word from كلمة.
   Everything goes through one AudioContext, so iPad plays it after the first tap. */
window.BoardSound = (() => {
    'use strict';
    let ctx, out, now = null; const words = new Map();
    function ready() {
        if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createDynamicsCompressor(); out.connect(ctx.destination); }
        if (ctx.state !== 'running') ctx.resume().catch(() => {}); return ctx.currentTime + .02;
    }
    function tone(at, from, to, long, { type = 'sine', loud = .28 } = {}) {
        const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(from, at); if (to !== from) o.frequency.exponentialRampToValueAtTime(to, at + long * .8);
        g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(loud, at + .012); g.gain.exponentialRampToValueAtTime(.0001, at + long); o.connect(g).connect(out); o.start(at); o.stop(at + long + .02);
    }
    function clap(at) {
        const n = ctx.createBuffer(1, ctx.sampleRate * .09, ctx.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / d.length * 6);
        const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = n; f.type = 'bandpass'; f.frequency.value = 1300 + Math.random() * 500; f.Q.value = .8; g.gain.value = .5; s.connect(f).connect(g).connect(out); s.start(at);
    }
    const PUT = {
        bell: ['رنة', t => { tone(t, 1047, 1047, .7); tone(t, 2093, 2093, .4, { loud: .08 }); }],
        pop: ['فقاعة', t => tone(t, 280, 950, .13, { loud: .4 })],
        magic: ['سحر', t => [784, 988, 1175, 1568].forEach((f, i) => tone(t + i * .07, f, f, .3, { loud: .18 }))],
        jump: ['نطة', t => { tone(t, 220, 620, .18, { type: 'triangle', loud: .35 }); tone(t + .17, 330, 880, .2, { type: 'triangle', loud: .3 }); }],
        coin: ['قطعة ذهب', t => { tone(t, 988, 988, .09, { type: 'triangle' }); tone(t + .08, 1319, 1319, .45, { type: 'triangle' }); }],
        drum: ['طبلة', t => { tone(t, 190, 70, .28, { loud: .6 }); clap(t); }],
        clap: ['تصفيق', t => { for (let i = 0; i < 9; i++) clap(t + i * .085 + Math.random() * .03); }],
        none: ['بلا صوت', () => {}]
    };
    async function word(id, wait = 0) {
        const at = ready() + wait;
        try {
            if (!words.has(id)) words.set(id, fetch(`assets/words/${id}.m4a`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b)));
            const data = await words.get(id); try { now?.stop(); } catch { /* ended */ }
            now = ctx.createBufferSource(); now.buffer = data; now.connect(out); now.start(Math.max(at, ctx.currentTime));
        } catch { words.delete(id); }
    }
    return { PUT, put: name => { const t = ready(); (PUT[name] || PUT.bell)[1](t); }, word, hush: () => { try { now?.stop(); } catch { /* ended */ } },
        step: () => { const t = ready(); tone(t, 660, 660, .25, { loud: .2 }); tone(t + .12, 880, 880, .4, { loud: .2 }); },
        full: () => { const t = ready() + .3; [523, 659, 784, 1047].forEach((f, i) => tone(t + i * .13, f, f, i === 3 ? .9 : .3, { loud: .2 })); } };
})();
