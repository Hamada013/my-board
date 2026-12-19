/* The therapist's and the child's own photos: shrunk to 640 px and kept in this browser (IndexedDB «my-board»). Nothing is uploaded. */
window.BoardPhotos = (() => {
    'use strict';
    const urls = new Map();
    const db = () => new Promise((ok, no) => { const r = indexedDB.open('my-board', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
    const op = async (mode, run) => { const d = await db(); try { return await new Promise((ok, no) => { const t = d.transaction('photos', mode), q = run(t.objectStore('photos')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); }); } finally { d.close(); } };
    async function load(ids) { for (const id of ids) try { const b = await op('readonly', s => s.get(id)); if (b) urls.set(id, URL.createObjectURL(new Blob([b.bytes], { type: b.type }))); } catch { /* private mode */ } }
    async function add(file) {
        const src = URL.createObjectURL(file), img = new Image();
        try { img.src = src; await img.decode(); } finally { URL.revokeObjectURL(src); }
        const k = Math.min(1, 640 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .85)), id = 'p_' + Date.now().toString(36);
        const bytes = await blob.arrayBuffer(); await op('readwrite', s => s.put({ bytes, type: 'image/jpeg' }, id)); urls.set(id, URL.createObjectURL(blob)); navigator.storage?.persist?.().catch(() => {}); return id;
    }
    return { load, add, url: id => urls.get(id), remove: async id => { await op('readwrite', s => s.delete(id)); URL.revokeObjectURL(urls.get(id)); urls.delete(id); } };
})();
