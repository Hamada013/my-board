/* لوحتي. Two tabs: «جدولي» (the session in pictures) and «نجومي» (tokens towards a reward). The lock hides every editing control; it opens
   with the therapist code and stays as it was left. On a family's device (assets/suite-child.js) there is no lock and no code: a pen opens the
   editing after a small sum, and a check hands the board back to the child. A child can never lose a token: only the unlocked «تراجع» takes a wrong tap back. */
(() => {
    'use strict';
    const $ = (s, el = document) => el.querySelector(s), S = window.BoardSound, P = window.BoardPhotos, KEY = 'my-board-v1';
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
    const I = { lock: '<rect x="5" y="11" width="14" height="10" rx="3"/><path d="M8 11V7.500a4 4 0 0 1 8 0V11"/>', open: '<rect x="5" y="11" width="14" height="10" rx="3"/><path d="M8 11V7a4 4 0 0 1 7.700-1.500"/>', pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', again: '<path d="M19.500 12a7.500 7.500 0 1 1-2.200-5.300L20 9.400M20 4.500v5h-5"/>',
        undo: '<path d="M19 18a7 7 0 0 0-7-10H5M9 4L5 8l4 4"/>', check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', speak: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', x: '<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>', cam: '<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.300"/>',
        photo: '<rect x="4" y="5" width="16" height="14" rx="2.500"/><path d="M5 17l5-5 3 3 2.500-2.500L19.500 17"/><circle cx="15.500" cy="9" r="1.200"/>', trash: '<path d="M5 7h14M10 7V4.500h4V7M7 7l1 12.500h8L17 7"/>', right: '<path d="M9 5l7 7-7 7"/>', left: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M20 12H5M11 5l-7 7 7 7"/>', swap: '<path d="M4 8.500h14M14.500 4.500l4 4-4 4M20 15.500H6M9.500 11.500l-4 4 4 4"/>', save: '<path d="M6 4h12v16l-6-4.500L6 20z"/>',
        plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
        strip: '<rect x="15" y="3" width="6" height="5" rx="1"/><rect x="15" y="10" width="6" height="5" rx="1"/><rect x="15" y="17" width="6" height="4" rx="1"/><rect x="3" y="5" width="8" height="14" rx="2"/>', two: '<rect x="12.500" y="6" width="8.500" height="12" rx="2"/><rect x="3" y="8.500" width="6" height="7" rx="1.500"/>', all: '<rect x="3" y="4" width="5" height="7" rx="1"/><rect x="9.500" y="4" width="5" height="7" rx="1"/><rect x="16" y="4" width="5" height="7" rx="1"/><rect x="3" y="13" width="5" height="7" rx="1"/><rect x="9.500" y="13" width="5" height="7" rx="1"/><rect x="16" y="13" width="5" height="7" rx="1"/>',
        slots: '<rect x="3" y="4" width="7" height="7" rx="1.500"/><rect x="14" y="4" width="7" height="7" rx="1.500"/><rect x="3" y="14" width="7" height="7" rx="1.500"/><rect x="14" y="14" width="7" height="7" rx="1.500"/>', path: '<circle cx="19" cy="19" r="2"/><circle cx="12.500" cy="17" r="2"/><circle cx="9" cy="11.500" r="2"/><circle cx="4.500" cy="5" r="2.500"/>' };
    const READY = ['c2_13', 'c2_18', 'c1_8', 'c2_11', 'talk', 'c2_20', 'c2_19', 'c24_18'], GROUPS = window.BOARD_CARDS.groups, TOKENS = window.BOARD_CARDS.tokens;
    const CARDS = new Map([...GROUPS.flatMap(g => g.cards), ...TOKENS].map(c => [c.id, c]));
    let st = { open: true, tab: 'schedule', steps: [...READY], done: 0, look: 'strip', n: 5, v: 0, tlook: 'slots', token: 'c38_2', sound: 'bell', reward: null, photos: [], saved: [] };
    try { st = { ...st, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { /* first time */ }
    const family = () => !!window.SuiteChild?.family, pro = () => !!window.SuiteChild?.pro;
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* private mode */ } };
    const photo = id => st.photos.find(p => p.id === id), known = id => CARDS.has(id) || !!photo(id), nameOf = id => CARDS.get(id)?.name || photo(id)?.name || '';
    const src = id => id.startsWith('p_') ? P.url(id) || '' : id.startsWith('a_') ? `assets/apps/${id.slice(2)}.webp` : `assets/cards/${id}.webp`;
    const img = id => `<img class="${id.startsWith('p_') ? 'ph' : ''}" src="${src(id)}" alt="" draggable="false">`, label = id => esc(nameOf(id) || 'صورة');
    const speaks = id => CARDS.has(id) && !CARDS.get(id).mute, word = (id, wait) => speaks(id) && S.word(id, wait), say = t => { $('#say').textContent = t; };
    let hold = 0; const busy = ms => { const t = performance.now(); if (t < hold) return true; hold = t + ms; return false; };   // fast little fingers must not finish two steps
    // The biggest squares that let n of them fit a w × h space.
    function fit(n, w, h, gap = 12, max = 999) { let best = { s: 0, c: 1 }; for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c), s = Math.min(max, (w - gap * (c - 1)) / c, (h - gap * (r - 1)) / r); if (s > best.s + .5) best = { s: Math.floor(s), c, r }; } return best; }
    const seg = (key, list) => `<div class="seg" role="group">${list.map(([v, d, name]) => `<button type="button" data-set="${key}:${v}" aria-pressed="${st[key] === v}" aria-label="${name}" title="${name}">${svg(d)}</button>`).join('')}</div>`;
    const tool = (act, d, name, off) => `<button type="button" class="tool" data-act="${act}" ${off ? 'disabled' : ''}>${svg(d)}<span>${name}</span></button>`;

    // ---- جدولي ----
    function schedule(fresh) {
        const box = $('#schedule'), n = st.steps.length, i = st.done, cur = st.steps[i], over = n && i >= n;
        const bar = st.open ? `<div class="bar">${seg('look', [['strip', I.strip, 'شريط وصندوق خلصنا'], ['two', I.two, 'الآن ثم بعدها'], ['all', I.all, 'كل الجلسة']])}${tool('steps', I.pen, 'تعديل الصور')}${tool('mine', I.save, 'جداولي')}${tool('change', I.swap, 'تغيير', !n || i >= n)}${tool('undo-step', I.undo, 'تراجع', !i)}${tool('restart', I.again, 'من البداية', !i)}</div>` : '';
        if (!n) { box.innerHTML = bar + `<div class="empty"><p>الجدول فارغ</p>${st.open ? '<button type="button" class="go" data-act="steps">أضف صوراً</button>' : ''}</div>`; return; }
        if (over) { box.innerHTML = bar + `<div class="over"><div class="pic">${img('c1_18')}</div><h2>خلصنا! أحسنت</h2><button type="button" class="go" data-act="restart">${svg(I.again)}من جديد</button></div>`; return; }
        const spk = id => speaks(id) ? `<button type="button" class="spk" data-word="${id}" aria-label="اسمع: ${label(id)}">${svg(I.speak)}</button>` : '';
        if (st.look === 'strip') box.innerHTML = bar + `<div class="strip-look"><ol class="strip">${st.steps.slice(i).map((id, k) => `<li><button type="button" class="pic${k ? '' : ' now'}" data-word="${id}" aria-label="${label(id)}">${img(id)}</button></li>`).join('')}</ol>
            <div class="mid"><button type="button" class="pic big${fresh ? ' in' : ''}" data-act="done" aria-label="خلصنا: ${label(cur)}">${img(cur)}</button><p class="lab">${esc(nameOf(cur))}${spk(cur)}</p></div>
            <div class="box"><b>خلصنا</b><div>${st.steps.slice(0, i).reverse().map((id, k) => `<button type="button" class="pic${fresh && !k ? ' in' : ''}" data-word="${id}" aria-label="${label(id)}، انتهى">${img(id)}</button>`).join('')}</div></div></div>`;
        else if (st.look === 'two') { const nx = st.steps[i + 1]; box.innerHTML = bar + `<div class="two-look"><div class="pair"><div class="one"><b>الآن</b><button type="button" class="pic now${fresh ? ' in' : ''}" data-act="done" aria-label="خلصنا: ${label(cur)}">${img(cur)}</button><p class="lab">${esc(nameOf(cur))}${spk(cur)}</p></div>
            ${nx ? `<span class="arr">${svg(I.next)}</span><div class="one nx"><b>بعدها</b><button type="button" class="pic" data-word="${nx}" aria-label="${label(nx)}">${img(nx)}</button><p class="lab">${esc(nameOf(nx))}</p></div>` : ''}</div><div class="dots" role="img" aria-label="${i} من ${n}">${st.steps.map((_, k) => `<i class="${k < i ? 'd' : ''}"></i>`).join('')}</div></div>`; }
        else {
            box.innerHTML = bar + '<div class="all-look"></div>'; const a = $('.all-look', box), f = fit(n, a.clientWidth - 4, a.clientHeight - 4, 14, 330);
            a.style.cssText = `grid-template-columns:repeat(${f.c},${f.s}px)`;
            a.innerHTML = st.steps.map((id, k) => `<button type="button" class="pic${k < i ? ' done' : k === i ? ' now' : ''}" style="height:${f.s}px" ${k === i ? 'data-act="done"' : `data-word="${id}"`} aria-label="${k === i ? 'خلصنا: ' : ''}${label(id)}${k < i ? '، انتهى' : ''}">${img(id)}<span class="n">${k + 1}</span>${k < i ? `<span class="ck${fresh && k === i - 1 ? ' in' : ''}">${svg(I.check)}</span>` : ''}</button>`).join('');
        }
    }
    function finish() {
        if (busy(900)) return; st.done++; save(); schedule(true);
        const next = st.steps[st.done]; if (next) { S.step(); word(next, .6); say(`الآن: ${nameOf(next) || 'صورة'}`); } else { S.full(); say('خلصنا! أحسنت'); }
    }

    // ---- نجومي ----
    function tokens(fresh, wait) {
        const box = $('#tokens'), full = st.v >= st.n && !wait, T = CARDS.get(st.token) || TOKENS[0];
        const bar = st.open ? `<div class="bar"><div class="num"><button type="button" data-n="-1" aria-label="خانة أقل" ${st.n <= Math.max(1, st.v) ? 'disabled' : ''}>${svg(I.minus)}</button><b aria-label="عدد الخانات">${st.n}</b><button type="button" data-n="1" aria-label="خانة أكثر" ${st.n >= 20 ? 'disabled' : ''}>${svg(I.plus)}</button></div>
            <div class="seg txt" role="group" aria-label="عدد الخانات">${[3, 5, 10, 15].map(k => `<button type="button" data-to="${k}" aria-pressed="${st.n === k}" ${k < st.v ? 'disabled' : ''}>${k}</button>`).join('')}</div>${seg('tlook', [['slots', I.slots, 'خانات'], ['path', I.path, 'طريق إلى المكافأة']])}
            <button type="button" class="tool pick" data-act="look"><img src="${src(T.id)}" alt=""><span>الشكل والصوت</span></button>${tool('undo-token', I.undo, 'تراجع', !st.v)}${tool('clear', I.again, 'من البداية', !st.v)}</div>` : '';
        const reward = `<div class="reward"><b>أعمل من أجل</b><button type="button" class="pic${st.reward ? '' : ' none'}" data-act="reward" aria-label="${st.reward ? 'المكافأة: ' + label(st.reward) : 'اختر المكافأة'}">${st.reward ? img(st.reward) : svg(I.plus)}</button><p class="lab">${st.reward ? esc(nameOf(st.reward)) : 'اختر'}</p></div>`;
        if (full) { box.innerHTML = bar + `<div class="over win"><div class="pic${fresh ? ' in' : ''}">${img(st.reward || st.token)}</div><h2>أحسنت!</h2><div class="row" aria-hidden="true">${Array(Math.min(st.n, 10)).fill(`<img src="${src(T.id)}" alt="">`).join('')}</div><button type="button" class="go" data-act="clear">${svg(I.again)}من جديد</button></div>`; return; }
        box.innerHTML = bar + `<div class="tk ${st.tlook}">${reward}<div class="field"></div></div><p class="count"><b>${st.v}</b> من ${st.n}</p>`;
        const f = $('.field', box), w = f.clientWidth - 6, h = f.clientHeight - 6, g = fit(st.n, w, h, st.tlook === 'path' ? 20 : 12, 170), rows = Math.ceil(st.n / g.c);
        const slot = (k, css) => `<button type="button" class="slot${k < st.v ? ' full' : ''}${fresh && k === st.v - 1 ? ' in' : ''}" style="${css}" data-act="${k < st.v ? '' : 'put'}" aria-label="${k < st.v ? `${T.name} ${k + 1}` : `خانة فارغة ${k + 1}`}">${k < st.v ? `<img src="${src(T.id)}" alt="" draggable="false">` : ''}</button>`;
        if (st.tlook === 'slots') { f.style.cssText = `grid-template-columns:repeat(${g.c},${g.s}px)`; f.innerHTML = Array.from({ length: st.n }, (_, k) => slot(k, `height:${g.s}px`)).join(''); return; }
        // The path snakes up from the bottom and always ends at the top left, beside the reward: any gap is at its start.
        const stepX = g.s + 20, at = n => { const k = n + rows * g.c - st.n, r = Math.floor(k / g.c), c = k % g.c, toLeft = (rows - 1 - r) % 2 === 0, x0 = (w - (g.c * stepX - 20)) / 2; const col = toLeft ? c : g.c - 1 - c; return [w - x0 - g.s / 2 - col * stepX + 3, h - (h - (rows * stepX - 20)) / 2 - g.s / 2 - r * stepX + 3 - (g.c > 2 && c % 2 && rows === 1 ? Math.min(30, (h - g.s) / 2) : 0)]; };
        const pts = Array.from({ length: st.n }, (_, k) => at(k));
        f.innerHTML = `<svg class="road" width="${w + 6}" height="${h + 6}" aria-hidden="true"><polyline points="${pts.map(p => p.join(',')).join(' ')}"/></svg>` + pts.map(([x, y], k) => slot(k, `width:${g.s}px;height:${g.s}px;left:${x - g.s / 2}px;top:${y - g.s / 2}px`)).join('');
    }
    function put() {
        if (busy(500) || st.v >= st.n) return; st.v++; save(); S.put(st.sound); say(`${st.v} من ${st.n}`);
        if (st.v < st.n) return tokens(true);
        // The last one is seen in its place for a moment before the reward.
        tokens(true, true); hold = performance.now() + 900; setTimeout(() => { if (st.v >= st.n && st.tab === 'tokens' && !pk.open) { tokens(true); S.full(); if (st.reward) word(st.reward, 1); say('أحسنت!'); } }, 800);
    }

    // ---- Choosing pictures: the schedule's steps, or the reward ----
    const pk = $('#picker'); let kind = '', group = 'session', arm = '', spot = 0;
    const same = (a, b) => a.join() === b.join();
    function openPicker(k) { kind = k; group = k === 'reward' ? 'toys' : 'session'; arm = ''; picker(); pk.showModal(); }
    function picker() {
        const keep = $('.pk-grid', pk)?.scrollTop || 0, steps = kind === 'steps', all = [...GROUPS, { id: 'mine', name: 'صوري', cards: st.photos }], cards = all.find(g => g.id === group).cards;
        pk.innerHTML = `<header><h2 id="pk-title">${steps ? 'صور الجلسة' : kind === 'change' ? `بدل «${label(st.steps[spot])}»` : 'أعمل من أجل'}</h2><button type="button" class="go" data-pk="close">تم</button></header>
            ${steps ? `<div class="row-steps">${st.steps.map((id, k) => `<div class="st"><span class="pic">${img(id)}<span class="n">${k + 1}</span></span><div><button type="button" data-mv="${k}:-1" aria-label="تقديم ${label(id)}" ${k ? '' : 'disabled'}>${svg(I.right)}</button><button type="button" data-rm="${k}" aria-label="حذف ${label(id)}">${svg(I.x)}</button><button type="button" data-mv="${k}:1" aria-label="تأخير ${label(id)}" ${k < st.steps.length - 1 ? '' : 'disabled'}>${svg(I.left)}</button></div></div>`).join('') || '<p>اضغط على الصور بالترتيب.</p>'}</div>
            <div class="pk-acts"><button type="button" class="tool" data-pk="ready">${svg(I.strip)}<span>جلسة جاهزة</span></button><button type="button" class="tool" data-pk="empty" ${st.steps.length ? '' : 'disabled'}>${svg(I.trash)}<span>إفراغ</span></button></div>` : ''}
            <div class="pk-tabs" role="group" aria-label="المجموعات">${all.map(g => `<button type="button" data-gr="${g.id}" aria-pressed="${g.id === group}">${esc(g.name)}</button>`).join('')}</div>
            <div class="pk-grid"><label class="cell add">${svg(I.cam)}<span>صوّر</span><input type="file" accept="image/*" capture="environment" aria-label="التقط صورة"></label><label class="cell add">${svg(I.photo)}<span>من الجهاز</span><input type="file" accept="image/*" aria-label="اختر صورة من الجهاز"></label>
            ${cards.map(c => `<div class="cell"><button type="button" class="pic${kind === 'reward' && st.reward === c.id ? ' now' : ''}" data-card="${c.id}" aria-label="${label(c.id)}">${img(c.id)}</button>${c.id.startsWith('p_') && st.open ? `<div class="mine"><input data-nm="${c.id}" value="${esc(c.name)}" placeholder="الاسم" maxlength="24" aria-label="اسم الصورة"><button type="button" class="${arm === c.id ? 'arm' : ''}" data-del="${c.id}" aria-label="${arm === c.id ? 'اضغط مرة ثانية للحذف' : 'حذف الصورة'}">${svg(I.trash)}</button></div>` : `<span>${esc(c.name)}</span>`}</div>`).join('')}</div><p class="pk-note" role="status"></p>`;
        $('.pk-grid', pk).scrollTop = keep;
    }
    function take(id) {
        if (kind === 'steps') { if (st.steps.length >= 12) return note('12 صورة على الأكثر.'); st.steps.push(id); word(id); save(); picker(); $('.row-steps', pk).scrollLeft = -9999; return; }
        if (kind === 'change') { const old = st.steps[spot]; if (old === id) return pk.close(); st.steps[spot] = id; save(); pk.close(); return changeCard(old, id); }
        st.reward = id; save(); word(id); pk.close();
    }
    const note = t => { $('.pk-note', pk).textContent = t; };
    pk.addEventListener('change', async e => {
        const t = e.target; if (t.dataset.nm) { const p = photo(t.dataset.nm); p.name = t.value.trim(); return save(); }
        const file = t.files?.[0]; if (!file) return; note('جارٍ الحفظ…');
        try { const id = await P.add(file); st.photos.unshift({ id, name: '' }); save(); group = 'mine'; if (kind === 'steps') { picker(); take(id); } else take(id); } catch { note('تعذّر حفظ الصورة. جرّب صورة أخرى.'); }
    });
    pk.addEventListener('click', async e => {
        const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (!d.del) arm = '';
        if (d.pk === 'close') return pk.close();
        if (d.pk === 'ready') { st.steps = [...READY]; st.done = 0; }
        else if (d.pk === 'empty') { st.steps = []; st.done = 0; }
        else if (d.gr) { group = d.gr; picker(); $('.pk-grid', pk).scrollTop = 0; return $(`[data-gr="${group}"]`, pk).focus(); }
        else if (d.card) return take(d.card);
        else if (d.rm) { const k = +d.rm; st.steps.splice(k, 1); if (k < st.done) st.done--; }
        else if (d.mv) { const [k, by] = d.mv.split(':').map(Number); [st.steps[k], st.steps[k + by]] = [st.steps[k + by], st.steps[k]]; }
        else if (d.del) { if (arm !== d.del) { arm = d.del; picker(); return note('اضغط مرة ثانية للحذف.'); } arm = ''; await P.remove(d.del).catch(() => {}); st.done -= st.steps.slice(0, st.done).filter(x => x === d.del).length; st.steps = st.steps.filter(x => x !== d.del); st.saved.forEach(s => { s.steps = s.steps.filter(x => x !== d.del); }); st.saved = st.saved.filter(s => s.steps.length); if (st.reward === d.del) st.reward = null; st.photos = st.photos.filter(p => p.id !== d.del); }
        save(); picker();
    });
    pk.addEventListener('close', render);

    // ---- Small windows: token shape and sound, the code, about ----
    const sm = $('#small');
    function lookWindow() {
        sm.innerHTML = `<header><h2 id="sm-title">الشكل والصوت</h2><button type="button" class="go" data-sm="close">تم</button></header><div class="shapes" role="group" aria-label="الشكل">${TOKENS.map(c => `<button type="button" class="pic${st.token === c.id ? ' now' : ''}" data-token="${c.id}" aria-pressed="${st.token === c.id}" aria-label="${esc(c.name)}">${img(c.id)}</button>`).join('')}</div>
            <div class="sounds" role="group" aria-label="الصوت">${Object.entries(S.PUT).map(([k, [name]]) => `<button type="button" data-sound="${k}" aria-pressed="${st.sound === k}">${svg(k === 'none' ? I.x : I.speak)}${name}</button>`).join('')}</div>`;
    }
    // A change of plan: the therapist picks a step that is still to come and its new picture; then the child is shown old → new.
    function whichStep() {
        sm.innerHTML = `<header><h2 id="sm-title">ماذا يتغيّر؟</h2><button type="button" class="tool" data-sm="close"><span>إلغاء</span></button></header><div class="shapes">${st.steps.map((id, k) => k < st.done ? '' : `<button type="button" class="pic${k === st.done ? ' now' : ''}" data-spot="${k}" aria-label="${k + 1}: ${label(id)}">${img(id)}<span class="n">${k + 1}</span></button>`).join('')}</div>`; sm.showModal();
    }
    function changeCard(old, id) {
        sm.innerHTML = `<div class="change"><h2 id="sm-title">${svg(I.swap)}تغيير</h2><div><div class="old"><div class="pic">${img(old)}</div><p>${esc(nameOf(old))}</p></div><span class="arr">${svg(I.next)}</span><div><div class="pic now in">${img(id)}</div><p>${esc(nameOf(id))}</p></div></div><button type="button" class="go" data-sm="close">${svg(I.check)}تمام</button></div>`;
        sm.showModal(); $('.go', sm).focus(); S.step(); word(id, .7); say(`تغيير: بدل ${nameOf(old) || 'صورة'}، ${nameOf(id) || 'صورة'}`);
    }
    // Saved schedules, kept on this device. Opening one over an unsaved schedule asks for a second tap.
    let sure = '';
    function savedWindow(text = '') {
        const list = [{ name: 'جلسة جاهزة', steps: READY, fixed: true }, ...st.saved], now = st.saved.find(s => same(s.steps, st.steps));
        sm.innerHTML = `<header><h2 id="sm-title">جداولي</h2><button type="button" class="go" data-sm="close">تم</button></header>
            ${st.steps.length ? `<form class="save-as"><input id="sv-name" maxlength="30" autocomplete="off" placeholder="اسم الجدول الحالي" aria-label="اسم الجدول الحالي" value="${esc(now?.name || '')}"><button type="submit" class="tool">${svg(I.save)}<span>حفظ</span></button></form>` : ''}<p class="pk-note" role="status">${esc(text)}</p>
            <ul class="saved">${list.map((s, k) => `<li><button type="button" class="open${same(s.steps, st.steps) ? ' on' : ''}" data-load="${k - 1}"><b>${esc(s.name)}</b><span>${s.steps.slice(0, 5).map(id => `<span class="pic">${img(id)}</span>`).join('')}<small>${s.steps.length} صور</small></span></button>${s.fixed ? '' : `<button type="button" class="bin${sure === 'd' + (k - 1) ? ' arm' : ''}" data-drop="${k - 1}" aria-label="حذف ${esc(s.name)}">${svg(I.trash)}</button>`}</li>`).join('')}</ul>`;
        if (!sm.open) sm.showModal();
        $('.save-as', sm)?.addEventListener('submit', e => {
            e.preventDefault(); const name = $('#sv-name').value.replace(/\s+/g, ' ').trim(); if (!name) return savedWindow('اكتب اسماً للجدول.');
            const old = st.saved.find(s => s.name === name); if (!old && st.saved.length >= 30) return savedWindow('30 جدولاً على الأكثر.');
            if (old) old.steps = [...st.steps]; else st.saved.unshift({ name, steps: [...st.steps] }); sure = ''; save(); savedWindow(old ? 'تم تحديث الجدول.' : 'تم الحفظ.');
        });
    }
    function loadSaved(k) {
        const steps = k < 0 ? READY : st.saved[k].steps, kept = !st.steps.length || same(st.steps, READY) || st.saved.some(s => same(s.steps, st.steps));
        if (!kept && sure !== 'l' + k) { sure = 'l' + k; return savedWindow('الجدول الحالي غير محفوظ. اضغط مرة ثانية لفتح هذا بدلاً منه.'); }
        sure = ''; st.steps = [...steps]; st.done = 0; save(); sm.close();
    }
    function sumWindow() {
        const a = 2 + Math.floor(Math.random() * 7), b = 2 + Math.floor(Math.random() * 7);
        sm.innerHTML = `<form class="code"><h2 id="sm-title">للأهل</h2><label for="sum">كم يساوي <bdi dir="ltr">${a} + ${b}</bdi>؟</label><input id="sum" type="text" inputmode="numeric" autocomplete="off" maxlength="2"><p role="alert"></p><div><button type="submit" class="go">فتح</button><button type="button" class="tool" data-sm="close"><span>إلغاء</span></button></div></form>`; sm.showModal(); $('#sum').focus();
        $('form', sm).onsubmit = e => { e.preventDefault(); if (Number($('#sum').value.replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)) || NaN) !== a + b) { $('[role=alert]', sm).textContent = 'حاول مرة ثانية.'; return $('#sum').select(); } st.open = true; save(); sm.close(); };
    }
    function codeWindow() {
        sm.innerHTML = `<form class="code"><h2 id="sm-title">رمز المعالج</h2><input id="pin" type="password" inputmode="numeric" autocomplete="off" aria-label="رمز المعالج"><p role="alert"></p><div><button type="submit" class="go">فتح</button><button type="button" class="tool" data-sm="close"><span>إلغاء</span></button></div></form>`; sm.showModal(); $('#pin').focus();
        $('form', sm).onsubmit = e => { e.preventDefault(); if ($('#pin').value.replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)) !== '013') { $('[role=alert]', sm).textContent = 'الرمز غير صحيح.'; return $('#pin').select(); } st.open = true; save(); sm.close(); };
    }
    function aboutWindow() {
        sm.innerHTML = `<header><h2 id="sm-title">لوحتي</h2><button type="button" class="go" data-sm="close">تم</button></header><ul class="how"><li>رتّب صور الجلسة من «تعديل الصور».</li><li>احفظ لكل طفل جدوله في «جداولي».</li><li>إذا تغيّرت الخطة اضغط «تغيير»، وأرِ الطفل الصورة القديمة والجديدة.</li><li>يضغط الطفل الصورة الكبيرة عندما ينتهي.</li><li>في «نجومي» يختار الطفل المكافأة أولاً، ثم يضع الشكل بعد كل نجاح.</li><li>لا تُسحب النجوم من الطفل. «تراجع» لتصحيح ضغطة بالخطأ فقط.</li><li>${family() ? 'اضغطوا علامة «جاهز للطفل» قبل إعطاء الجهاز للطفل. يفتح القلم التعديل من جديد.' : 'اضغط القفل قبل إعطاء الجهاز للطفل. رمز الفتح هو رمز المعالج.'}</li><li>الصور والجدول محفوظة على هذا الجهاز فقط.</li></ul>
            <div class="who"><b>اختصاصي الكلام واللغة أحمد غانم</b><a href="https://wa.me/963988451245" target="_blank" rel="noopener" aria-label="واتساب">${svg('<path d="M4 20l1.300-3.900A8 8 0 1 1 8 19z"/><path d="M9.200 9.300c.3 2 1.600 3.400 3.600 4.100l1.100-1.100 1.800.8-.4 1.600c-3.400.2-6.600-3-6.400-6.400l1.600-.4.8 1.800z"/>')}</a><a href="https://ahmadghanem-slp.pages.dev" target="_blank" rel="noopener" aria-label="الموقع">${svg('<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c2.500 2.500 2.500 14.500 0 17M12 3.500c-2.500 2.500-2.500 14.500 0 17"/>')}</a></div>`; sm.showModal();
    }
    sm.addEventListener('click', e => { const d = e.target.closest('button')?.dataset; if (!d) return; if (d.sm) return sm.close();
        if (d.spot) { spot = +d.spot; sm.close(); return openPicker('change'); } if (d.load) return loadSaved(+d.load);
        if (d.drop) { const k = 'd' + d.drop; if (sure !== k) { sure = k; return savedWindow('اضغط مرة ثانية للحذف.'); } sure = ''; st.saved.splice(+d.drop, 1); save(); return savedWindow('تم الحذف.'); }
         if (d.token) st.token = d.token; else if (d.sound) st.sound = d.sound; else return; save(); S.put(st.sound); lookWindow(); $(d.token ? `[data-token="${d.token}"]` : `[data-sound="${d.sound}"]`, sm).focus(); });
    sm.addEventListener('close', render);

    // ---- The page ----
    function render() {
        document.body.classList.toggle('locked', !st.open);
        const l = $('#lock'), [icon, name] = family() || pro() ? (st.open ? [I.check, 'جاهز للطفل'] : [I.pen, pro() ? 'تعديل' : 'تعديل، للأهل']) : st.open ? [I.open, 'قفل للطفل'] : [I.lock, 'فتح للمعالج']; l.innerHTML = svg(icon); l.classList.toggle('on', st.open); l.setAttribute('aria-label', name); l.title = l.getAttribute('aria-label');
        for (const k of ['schedule', 'tokens']) { $('#' + k).hidden = st.tab !== k; $(`[data-tab="${k}"]`).setAttribute('aria-current', st.tab === k ? 'page' : 'false'); }
        st.tab === 'schedule' ? schedule() : tokens();
    }
    document.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b || b.closest('dialog')) return; const d = b.dataset;
        if (b.id === 'lock') { if (st.open) { st.open = false; save(); return render(); } if (pro()) { st.open = true; save(); return render(); } return family() ? sumWindow() : codeWindow(); }
        if (b.id === 'about-btn') return aboutWindow();
        if (d.tab) { S.hush(); st.tab = d.tab; save(); return render(); }
        if (d.word) return word(d.word);
        if (d.act === 'done') return finish();
        if (d.act === 'put') return put();
        if (d.act === 'reward') { if (st.open || !st.v) return openPicker('reward'); return word(st.reward); }
        if (d.act === 'steps') return openPicker('steps');
        if (d.act === 'mine') { sure = ''; return savedWindow(); } if (d.act === 'change') return whichStep();
        if (d.act === 'look') { lookWindow(); return sm.showModal(); }
        if (d.act === 'restart') st.done = 0; else if (d.act === 'undo-step') st.done = Math.max(0, st.done - 1);
        else if (d.act === 'clear') { st.v = 0; hold = performance.now() + 500; } else if (d.act === 'undo-token') st.v = Math.max(0, st.v - 1);
        else if (d.n) st.n = Math.max(1, st.v, Math.min(20, st.n + +d.n)); else if (d.to) st.n = +d.to;
        else if (d.set) { const [k, v] = d.set.split(':'); st[k] = v; } else return;
        save(); render(); const again = d.n ? `[data-n="${d.n}"]` : d.to ? `[data-to="${d.to}"]` : d.set ? `[data-set="${d.set}"]` : ''; if (again) $(again)?.focus();
    });
    let size = 0; addEventListener('resize', () => { clearTimeout(size); size = setTimeout(() => { if (!pk.open && !sm.open) render(); }, 120); });
    document.addEventListener('contextmenu', e => { if (!st.open && e.target.tagName !== 'INPUT') e.preventDefault(); });
    (async () => {
        st.saved = st.saved.map(s => ({ ...s, steps: s.steps.filter(known) })).filter(s => s.steps.length); st.steps = st.steps.filter(known); st.done = Math.min(st.done, st.steps.length); if (st.reward && !known(st.reward)) st.reward = null; if (!CARDS.has(st.token)) st.token = 'c38_2';
        const hash = location.hash.slice(1); if (hash === 'tokens' || hash === 'schedule') st.tab = hash;
        render(); if (st.photos.length) { await P.load(st.photos.map(p => p.id)); if (!pk.open && !sm.open) render(); }
    })();
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {   // «نسخة جديدة»: the card asks, or the update waits for the next launch
        let had = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) location.reload(); had = true; });
        const offer = () => { if (reg.waiting && navigator.serviceWorker.controller) UpdateNote.offer(() => reg.waiting ? reg.waiting.postMessage('ACTIVATE') : location.reload()); }, follow = w => w?.addEventListener('statechange', () => { if (w.state === 'installed') offer(); });
        offer(); follow(reg.installing); reg.addEventListener('updatefound', () => follow(reg.installing)); document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
    }).catch(() => {});
})();
