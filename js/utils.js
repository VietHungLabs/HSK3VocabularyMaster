const U = (() => {
    const T = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', ü: 'ǖǘǚǜ' };
    const mark = (w, t) => {
        if (t > 4) return w; let i = w.indexOf('a'); if (i < 0) i = w.indexOf('e'); if (i < 0 && w.includes('ou')) i = w.indexOf('o');
        if (i < 0) for (let k = w.length - 1; k >= 0; k--)if (T[w[k]]) { i = k; break } return i < 0 ? w : w.slice(0, i) + T[w[i]][t - 1] + w.slice(i + 1)
    };
    const key = s => String(s || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    const senses = m => { const s = new Set([key(m)]); String(m).replace(/…|\.\.\./g, '').split(/[,;]/).forEach(p => [p, p.replace(/\(.*?\)/g, '')].forEach(x => { const k = key(x); if (k) s.add(k) })); return s };
    return {
        key, senses,
        shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a },
        py: s => String(s || '').normalize('NFC').toLowerCase().replace(/u:|v/g, 'ü').replace(/[\s'’\-]/g, '').replace(/([a-zü]+)([1-5])/g, (m, w, t) => mark(w, +t)).normalize('NFC'),
        hk: s => String(s || '').replace(/\s/g, ''),
        fold: s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').toLowerCase(),
        overlap(a, b) { const B = senses(b); return [...senses(a)].some(x => B.has(x)) },
        mOk(ans, m) { const S = senses(m), k = key(ans); if (!k) return false; if (S.has(k)) return true; const p = String(ans).split(/[,;]/).map(key).filter(Boolean); return p.length > 0 && p.every(x => S.has(x)) }
    }
})();
