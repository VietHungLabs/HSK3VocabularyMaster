(() => {
    const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const TY = { 1: ['Hán → nghĩa (nhập)'], 2: ['Hán → Pinyin (nhập)'], 3: ['Hán → loại từ (chọn)', 1], 4: ['Nghĩa → Hán (nhập)'], 5: ['Hán → Pinyin (chọn)'], 6: ['Nghĩa → Hán (chọn)'], 7: ['Hán → nghĩa (chọn)'], 8: ['Hán → loại từ (chọn)', 1], 9: ['Pinyin → Hán (chọn)'], 10: ['Tổng hợp Hán–Pinyin–nghĩa'] };
    const OF = { 3: 'PartOfSpeech', 5: 'Pinyin', 6: 'Hanzi', 7: 'Meaning', 8: 'PartOfSpeech', 9: 'Hanzi' };
    let W = [], M = {}, META = {}, S = Store.def(), R = { mode: 'all', deck: [], i: 0, f: 0 }, C = { n: 20, types: [], scope: 'all', min: 0 }, B = { q: '', lv: '', st: '', so: 'id' };
    const save = () => Store.save(S), hasPOS = () => W.some(w => w.PartOfSpeech), toast = m => { const t = $('#toast'); t.textContent = m; t.hidden = false; setTimeout(() => t.hidden = true, 3000) };
    const mastered = () => Object.values(S.mastery).filter(v => v == 'm').length, fmt = ms => { ms = Math.max(0, Math.ceil(ms / 1000)); return String(Math.floor(ms / 60)).padStart(2, '0') + ':' + String(ms % 60).padStart(2, '0') };
    const card = (t, v) => `<div class=card><span class=mu>${t}</span><b>${v}</b></div>`;
    const chart = h => !h.length ? '<p class=mu>Chưa có bài kiểm tra.</p>' : `<svg viewBox="0 0 ${h.length * 48 + 10} 150" class=ch>${h.map((x, i) => `<rect x=${i * 48 + 10} y=${130 - x.score * 12} width=34 height=${x.score * 12} rx=4 /><text x=${i * 48 + 27} y=${125 - x.score * 12} text-anchor=middle>${x.score}</text>`).join('')}<line x1=0 x2=${h.length * 48 + 10} y1=130 y2=130 stroke="#cbd5e1" /></svg>`;
    const hist = l => !l.length ? '<p class=mu>Chưa có lịch sử.</p>' : `<div class=w><table><tr><th>Thời gian</th><th>Số câu</th><th>Đúng</th><th>Điểm /10</th><th>Thời lượng</th></tr>${l.map(x => `<tr><td>${new Date(x.date).toLocaleString('vi-VN')}${x.retry ? ' <i class=mu>(làm lại câu sai)</i>' : ''}</td><td>${x.n}</td><td>${x.ok}</td><td><b>${x.score}</b></td><td>${fmt(x.secs * 1000)}</td></tr>`).join('')}</table></div>`;
    const levels = () => [...new Set(W.map(w => w.Level))].sort();

    function dash() {
        const m = mastered(), h = S.history.filter(x => !x.retry), avg = h.length ? (h.reduce((a, x) => a + x.score, 0) / h.length).toFixed(2) : '—';
        return `<h1>Tổng quan</h1><div class=cards>${card('Tổng số từ', W.length)}${card('Đã thuộc', m)}${card('Chưa thuộc', W.length - m)}${card('Điểm TB (/10)', avg)}${card('Số bài kiểm tra', h.length)}</div>
<div class=panel><h2>Tiến độ học tập</h2><div class=bar><i style="width:${(m / W.length * 100).toFixed(1)}%"></i></div><p class=mu>${m}/${W.length} từ đã thuộc</p>${levels().map(l => { const t = W.filter(w => w.Level == l), k = t.filter(w => S.mastery[w.ID] == 'm').length; return `<div>${l}: ${k}/${t.length}<div class=bar><i style="width:${k / t.length * 100}%"></i></div></div>` }).join('')}</div>
<div class=panel><h2>Điểm các bài gần đây</h2>${chart(h.slice(-12))}</div><div class=panel><h2>Lịch sử gần đây</h2>${hist(S.history.slice(-5).reverse())}</div>`
    }

    const deckFor = m => W.filter(w => m == 'wrong' ? S.wrong[w.ID] > 0 : m == 'new' ? S.mastery[w.ID] != 'm' : true);
    function review() {
        if (!R.init) { R.deck = deckFor(R.mode); R.init = 1 } const w = R.deck[R.i], st = w && S.mastery[w.ID];
        return `<h1>Ôn tập</h1><div class=row><select id=rm>${[['all', 'Toàn bộ'], ['wrong', 'Từ sai'], ['new', 'Từ chưa thuộc']].map(([v, t]) => `<option value=${v} ${R.mode == v ? 'selected' : ''}>${t}</option>`).join('')}</select><button data-a=shuf>Xáo trộn</button><span class=mu>${R.deck.length} từ</span></div>` +
            (!w ? '<div class=panel>Không có từ nào trong chế độ này.</div>' : `<div class=fc data-a=flip>${R.f ? `<div class="hz sm">${esc(w.Hanzi)}</div><div class=py>${esc(w.Pinyin)}</div><div style="font-size:22px">${esc(w.Meaning)}</div><div class=mu>Loại từ: ${esc(w.PartOfSpeech || 'chưa có trong dữ liệu gốc')}</div><div class=mu>${st == 'm' ? '✔ Đã thuộc' : st == 'r' ? '⟳ Cần ôn' : 'Chưa đánh dấu'}</div>` : `<div class=hz>${esc(w.Hanzi)}</div><div class=mu>Nhấn để lật (Space)</div>`}</div>
<div class=row style="margin-top:12px;justify-content:center"><button data-a=prev>← Trước</button><button data-a=flip>Lật thẻ</button><button data-a=next>Sau →</button><button class=ok data-a=m>Đã thuộc</button><button class=no data-a=r>Cần ôn</button></div><p class=mu style="text-align:center">Từ ${R.i + 1}/${R.deck.length} · STT ${w.ID} · ${w.Level}</p>`)
    }

    const scopePool = s => W.filter(w => s == 'all' || (s == 'new' ? S.mastery[w.ID] != 'm' : s == 'wrong' ? S.wrong[w.ID] > 0 : w.Level == s));
    function cfg() {
        const pos = hasPOS(); return `<h1>Kiểm tra</h1><div class=panel><h2>Cấu hình bài kiểm tra</h2>
<div class=row><b>Số từ:</b>${[20, 25, 30].map(n => `<label><input type=radio name=n value=${n} ${C.n == n ? 'checked' : ''}> ${n}</label>`).join('')}</div>
<div class=row><label>Phạm vi: <select id=sc>${[['all', 'Toàn bộ'], ['new', 'Từ chưa thuộc'], ['wrong', 'Từ hay sai'], ...levels().map(l => [l, 'Cấp ' + l])].map(([v, t]) => `<option value=${v} ${C.scope == v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
<label>Thời gian: <select id=tm>${[[0, 'Không giới hạn'], [5, '5 phút'], [10, '10 phút'], [15, '15 phút'], [20, '20 phút'], [30, '30 phút']].map(([v, t]) => `<option value=${v} ${C.min == v ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
<b>Dạng bài:</b>${Object.entries(TY).map(([k, [t, needPOS]]) => { const off = needPOS && !pos; return `<label class=lab><input type=checkbox name=ty value=${k} ${off ? 'disabled' : C.types.includes(+k) ? 'checked' : ''}> ${k}. ${t}${off ? ' <i class=mu>— chưa khả dụng: dữ liệu gốc không có loại từ</i>' : ''}</label>` }).join('')}
<p class=mu>Đề được xáo trộn tự động, mỗi từ chỉ xuất hiện một lần. Chấm Pinyin yêu cầu đúng thanh điệu (chấp nhận ni3 hoặc nǐ); chấm nghĩa yêu cầu đúng dấu tiếng Việt.</p>
<button class=p data-a=start>Bắt đầu</button></div>`}

    function pick(w, t) {
        const f = OF[t];
        const baseOk = d => d.ID != w.ID && U.hk(d.Hanzi) != U.hk(w.Hanzi);
        if (f == 'PartOfSpeech') {
            const cur = String(w.PartOfSpeech || '').trim();
            const pool = U.shuffle(W.filter(d => baseOk(d) && String(d.PartOfSpeech || '').trim() && String(d.PartOfSpeech).trim() != cur));
            const seen = new Set([cur.toLowerCase()]), o = [];
            for (const d of pool) {
                const k = String(d.PartOfSpeech).trim().toLowerCase();
                if (!seen.has(k)) { seen.add(k); o.push(d) }
                if (o.length == 3) break;
            }
            if (o.length < 3) {
                for (const d of U.shuffle(W.filter(d => baseOk(d) && !o.some(x => x.ID == d.ID)))) {
                    o.push(d);
                    if (o.length == 3) break;
                }
            }
            return o;
        }
        const ok = d => baseOk(d) && U.key(d[f]) != U.key(w[f]) && ((t != 5 && t != 9) || U.py(d.Pinyin) != U.py(w.Pinyin)) && ((t != 6 && t != 7) || !U.overlap(d.Meaning, w.Meaning));
        const c = U.shuffle(W.filter(ok)), same = c.filter(d => d.Hanzi.length == w.Hanzi.length), o = [], seen = new Set([U.key(w[f])]);
        for (const d of [...same, ...c]) { const k = U.key(d[f]); if (!seen.has(k)) { seen.add(k); o.push(d) } if (o.length == 3) break }
        return o;
    }
    function start() {
        const ty = C.types.filter(t => !TY[t][1] || hasPOS()); if (!ty.length) return toast('Hãy chọn ít nhất một dạng bài.');
        const pool = scopePool(C.scope); if (!pool.length) return toast('Phạm vi đã chọn chưa có từ nào.'); const n = Math.min(C.n, pool.length); if (n < C.n) toast(`Phạm vi chỉ có ${n} từ nên đề có ${n} câu.`);
        let seq = []; while (seq.length < n) seq = seq.concat(U.shuffle(ty));
        const qs = U.shuffle(pool).slice(0, n).map((w, i) => { const t = seq[i], q = { t, w: w.ID, a: null }; if (OF[t]) q.o = U.shuffle([w, ...pick(w, t)]).map(x => x.ID); return q });
        S.active = { qs, i: 0, start: Date.now(), deadline: C.min ? Date.now() + C.min * 60000 : 0, done: false }; save(); render()
    }

    const answered = q => q.a && (typeof q.a == 'object' ? (q.a.p || q.a.m) : String(q.a).trim());
    function run() {
        const A = S.active, q = A.qs[A.i], w = M[q.w], t = q.t, f = OF[t];
        const prompt = (t == 4 || t == 6) ? `<div class="q t">${esc(w.Meaning)}</div>` : t == 9 ? `<div class="q t">${esc(w.Pinyin)}</div>` : `<div class=q>${esc(w.Hanzi)}</div>`;
        const body = q.o ? `<div class=opts>${q.o.map(id => `<button data-a=pick data-v=${id} class="${q.a == id ? 'sel ' : ''}${f == 'Hanzi' ? 'big' : ''}">${esc(M[id][f])}</button>`).join('')}</div>` :
            t == 10 ? `<label class=lab>Pinyin <input type=text id=ap value="${esc(q.a?.p || '')}" autocomplete=off autocapitalize=off spellcheck=false></label><label class=lab>Nghĩa tiếng Việt <input type=text id=am value="${esc(q.a?.m || '')}" autocomplete=off spellcheck=false></label>` :
                `<input type=text id=ans value="${esc(q.a || '')}" placeholder="${t == 4 ? 'Nhập chữ Hán' : t == 2 ? 'Nhập Pinyin' : 'Nhập nghĩa tiếng Việt'}" autocomplete=off autocapitalize=off spellcheck=false>`;
        return `<div class=row style="justify-content:space-between"><span class=mu>Câu ${A.i + 1}/${A.qs.length} · ${TY[t][0]}</span><span id=timer>${A.deadline ? fmt(A.deadline - Date.now()) : '∞'}</span></div><div class=panel>${prompt}${body}</div>
<div class=row><button data-a=pv ${A.i ? '' : 'disabled'}>← Trước</button><button data-a=nx ${A.i < A.qs.length - 1 ? '' : 'disabled'}>Sau →</button><button class=p data-a=submit style="margin-left:auto">Nộp bài</button></div><div class=nv>${A.qs.map((x, j) => `<b data-a=go data-i=${j} class="${j == A.i ? 'cur' : answered(x) ? 'ok' : ''}">${j + 1}</b>`).join('')}</div>`
    }

    function grade(q) {
        const w = M[q.w], a = q.a; if (!answered(q)) return { ok: false };
        switch (q.t) {
            case 1: return { ok: U.mOk(a, w.Meaning) }; case 2: return { ok: U.py(a) == U.py(w.Pinyin) };
            case 4: return { ok: W.some(x => U.hk(x.Hanzi) == U.hk(a) && U.key(x.Meaning) == U.key(w.Meaning)) };
            case 10: { const p = U.py(a.p || '') == U.py(w.Pinyin), m = U.mOk(a.m || '', w.Meaning); return { ok: p && m, p, m } } default: return { ok: a == q.w }
            case 3:
            case 8: {
                const picked = M[a];
                return { ok: !!picked && String(picked.PartOfSpeech || '').trim() == String(w.PartOfSpeech || '').trim() };
            }
        }
    }
    function submit() {
        const A = S.active; if (!A || A.done) return; A.qs.forEach(q => { const g = grade(q); q.ok = g.ok; q.d = g; if (!g.ok) S.wrong[q.w] = (S.wrong[q.w] || 0) + 1 });
        const ok = A.qs.filter(q => q.ok).length; A.done = true; A.ok = ok; A.score = +(ok / A.qs.length * 10).toFixed(2); A.secs = Math.round((Date.now() - A.start) / 1000);
        S.history.push({ date: Date.now(), n: A.qs.length, ok, score: A.score, secs: A.secs, retry: !!A.retry }); save()
    }
    const shown = (q, k) => {
        const w = M[q.w];
        if (k == 'c') return q.t == 10 ? `${w.Pinyin} | ${w.Meaning}` : [3, 8].includes(q.t) ? (w.PartOfSpeech || '—') : [1, 7].includes(q.t) ? w.Meaning : [2, 5].includes(q.t) ? w.Pinyin : `${w.Hanzi} (${w.Pinyin})`;
        const a = q.a;
        if (!answered(q)) return '(bỏ trống)';
        return q.o ? (M[a]?.[OF[q.t]] ?? '—') : q.t == 10 ? `${a.p || '—'} | ${a.m || '—'}` : a;
    };
    function result() {
        const A = S.active, bt = {}; A.qs.forEach(q => { (bt[q.t] = bt[q.t] || [0, 0])[1]++; if (q.ok) bt[q.t][0]++ }); const bad = A.qs.filter(q => !q.ok).length;
        return `<h1>Kết quả</h1><div class=panel style="text-align:center"><div class=sc>${A.score}<small class=mu>/10</small></div><p><span class=g>Đúng ${A.ok}</span> · <span class=r>Sai ${bad}</span> · ${A.qs.length} câu · ${fmt(A.secs * 1000)}</p>
<button class=p data-a=retry ${bad ? '' : 'disabled'}>Làm lại câu sai</button> <button data-a=newtest>Bài kiểm tra mới</button></div>
<div class=panel><h2>Phân tích theo dạng bài</h2><table><tr><th>Dạng</th><th>Đúng/Tổng</th></tr>${Object.entries(bt).map(([t, [o, n]]) => `<tr><td>${TY[t][0]}</td><td>${o}/${n}</td></tr>`).join('')}</table></div>
<div class="panel w"><h2>Chi tiết</h2><table><tr><th>#</th><th>Từ</th><th>Bạn trả lời</th><th>Đáp án đúng</th><th></th></tr>${A.qs.map((q, i) => `<tr><td>${i + 1}</td><td>${esc(M[q.w].Hanzi)}</td><td>${esc(shown(q, 'a'))}</td><td>${esc(shown(q, 'c'))}</td><td class=${q.ok ? 'g' : 'r'}>${q.ok ? '✔' : '✘'}</td></tr>`).join('')}</table></div>`
    }
    const test = () => !S.active ? cfg() : S.active.done ? result() : run();

    let B_rows = () => {
        let l = W.filter(w => (!B.lv || w.Level == B.lv) && (!B.q || U.fold(w.Hanzi + ' ' + w.Pinyin + ' ' + w.Meaning).includes(U.fold(B.q))) && (!B.st || (B.st == 'w' ? S.wrong[w.ID] > 0 : B.st == 'n' ? !S.mastery[w.ID] : S.mastery[w.ID] == B.st)));
        const so = { id: (a, b) => a.ID - b.ID, py: (a, b) => U.fold(a.Pinyin).localeCompare(U.fold(b.Pinyin)), hz: (a, b) => a.Hanzi.localeCompare(b.Hanzi, 'zh'), wr: (a, b) => (S.wrong[b.ID] || 0) - (S.wrong[a.ID] || 0) };
        return l.sort(so[B.so])
    };
    const st = id => ({ m: 'Đã thuộc', r: 'Cần ôn' }[S.mastery[id]] || 'Chưa học'), dash_ = v => v ? esc(Array.isArray(v) ? v.join(', ') : v) : '<span class=mu>—</span>';
    function bank() {
        return `<h1>Ngân hàng từ vựng</h1><p class=mu>Dữ liệu gốc không có các trường: ${(META.missing || []).join(', ')} (hiển thị “—”, không tự suy đoán).</p><div class=row><input id=bq placeholder="Tìm Hán / Pinyin / nghĩa" value="${esc(B.q)}"><select id=bl><option value="">Mọi cấp</option>${levels().map(l => `<option ${B.lv == l ? 'selected' : ''}>${l}</option>`).join('')}</select>
<select id=bs>${[['', 'Mọi trạng thái'], ['m', 'Đã thuộc'], ['r', 'Cần ôn'], ['n', 'Chưa học'], ['w', 'Từng sai']].map(([v, t]) => `<option value="${v}" ${B.st == v ? 'selected' : ''}>${t}</option>`).join('')}</select>
<select id=bo>${[['id', 'Sắp xếp: STT'], ['py', 'Pinyin A–Z'], ['hz', 'Chữ Hán'], ['wr', 'Sai nhiều nhất']].map(([v, t]) => `<option value=${v} ${B.so == v ? 'selected' : ''}>${t}</option>`).join('')}</select><span id=bc class=mu></span></div><div class=w><table><thead><tr><th>ID</th><th>Hanzi</th><th>Pinyin</th><th>Meaning</th><th>PartOfSpeech</th><th>Synonyms</th><th>Example</th><th>ExampleMeaning</th><th>Cấp</th><th>Trạng thái</th><th>Sai</th></tr></thead><tbody id=br></tbody></table></div>`
    }
    function fill() { const l = B_rows(); $('#bc').textContent = l.length + ' từ'; $('#br').innerHTML = l.map(w => `<tr><td>${w.ID}</td><td style="font-size:20px">${esc(w.Hanzi)}</td><td>${esc(w.Pinyin)}</td><td>${esc(w.Meaning)}</td><td>${dash_(w.PartOfSpeech)}</td><td>${dash_(w.Synonyms)}</td><td>${dash_(w.Example)}</td><td>${dash_(w.ExampleMeaning)}</td><td>${w.Level}</td><td>${st(w.ID)}</td><td>${S.wrong[w.ID] || 0}</td></tr>`).join('') }

    function stats() {
        const top = Object.entries(S.wrong).filter(([id, c]) => M[id] && c > 0).sort((a, b) => b[1] - a[1]).slice(0, 20);
        return `<h1>Thống kê</h1><div class=panel><h2>Điểm theo thời gian</h2>${chart(S.history.filter(x => !x.retry).slice(-20))}</div>
<div class=panel><h2>Từ thường xuyên sai</h2>${top.length ? `<table><tr><th>Từ</th><th>Pinyin</th><th>Nghĩa</th><th>Số lần sai</th></tr>${top.map(([id, c]) => `<tr><td style="font-size:20px">${esc(M[id].Hanzi)}</td><td>${esc(M[id].Pinyin)}</td><td>${esc(M[id].Meaning)}</td><td>${c}</td></tr>`).join('')}</table>` : '<p class=mu>Chưa có từ sai.</p>'}</div>
<div class=panel><h2>Lịch sử kiểm tra</h2>${hist([...S.history].reverse())}</div>
<div class=panel><h2>Sao lưu dữ liệu</h2><div class=row><button data-a=export>Xuất JSON</button><label>Nhập JSON: <input type=file id=imp accept=".json,application/json"></label><button class=no data-a=reset>Xóa toàn bộ dữ liệu</button></div>${Store.ok() ? '' : '<p class=r>LocalStorage không khả dụng: dữ liệu chỉ lưu tạm trong phiên này.</p>'}</div>`
    }

    const routes = { dash, review, test, bank, stats };
    function render() { const r = (location.hash || '#/dash').slice(2); const k = routes[r] ? r : 'dash'; $('#main').innerHTML = routes[k](); document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.hash == '#/' + k)); if (k == 'bank') fill() }
    const move = d => { if (!R.deck.length) return; R.i = (R.i + d + R.deck.length) % R.deck.length; R.f = 0; render() }, cur = () => S.active;
    const ACT = {
        flip() { R.f ^= 1; render() }, prev: () => move(-1), next: () => move(1), shuf() { R.deck = U.shuffle(R.deck); R.i = 0; R.f = 0; render() },
        m() { mark('m') }, r() { mark('r') }, start, submit() { const A = cur(), n = A.qs.filter(q => !answered(q)).length; if (n && !confirm(`Còn ${n} câu chưa trả lời. Vẫn nộp bài?`)) return; submit(); render() },
        pick(e) { cur().qs[cur().i].a = e.dataset.v; save(); render() }, go(e) { cur().i = +e.dataset.i; save(); render() }, pv() { cur().i--; save(); render() }, nx() { cur().i++; save(); render() },
        retry() { const A = cur(), qs = A.qs.filter(q => !q.ok).map(q => ({ t: q.t, w: q.w, o: q.o, a: null })); S.active = { qs, i: 0, start: Date.now(), deadline: 0, done: false, retry: true }; save(); render() },
        newtest() { S.active = null; save(); render() },
        export() { const b = new Blob([JSON.stringify({ app: 'hsk3vm', v: 1, data: { ...S, active: null } }, null, 1)], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'hsk3-backup-' + new Date().toISOString().slice(0, 10) + '.json'; a.click(); URL.revokeObjectURL(a.href) },
        reset() { if (confirm('Xóa toàn bộ tiến độ và lịch sử? Không thể hoàn tác.')) { S = Store.def(); save(); R.init = 0; render() } }
    };
    function mark(v) { const w = R.deck[R.i]; if (!w) return; S.mastery[w.ID] = v; save(); toast(v == 'm' ? 'Đã đánh dấu: đã thuộc' : 'Đã đánh dấu: cần ôn'); move(1) }
    document.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (t && ACT[t.dataset.a]) ACT[t.dataset.a](t) });
    document.addEventListener('input', e => {
        const t = e.target, A = cur(); if (A && !A.done && ['ans', 'ap', 'am'].includes(t.id)) { const q = A.qs[A.i]; q.a = t.id == 'ans' ? t.value : { ...(q.a || {}), [t.id == 'ap' ? 'p' : 'm']: t.value }; save() }
        if (t.id == 'bq') { B.q = t.value; fill() }
    });
    document.addEventListener('change', e => {
        const t = e.target, id = t.id, nm = t.name;
        if (id == 'rm') { R.mode = t.value; R.deck = deckFor(R.mode); R.i = 0; R.f = 0; render() } else if (nm == 'n') C.n = +t.value; else if (nm == 'ty') C.types = [...document.querySelectorAll('[name=ty]:checked')].map(x => +x.value);
        else if (id == 'sc') C.scope = t.value; else if (id == 'tm') C.min = +t.value; else if (id == 'bl') { B.lv = t.value; fill() } else if (id == 'bs') { B.st = t.value; fill() } else if (id == 'bo') { B.so = t.value; fill() }
        else if (id == 'imp' && t.files[0]) {
            const fr = new FileReader(); fr.onload = () => {
                try {
                    const o = JSON.parse(fr.result), d = o.data; if (o.app != 'hsk3vm' || !d || typeof d.mastery != 'object' || typeof d.wrong != 'object' || !Array.isArray(d.history)) throw 0;
                    const n = Store.def(); Object.entries(d.mastery).forEach(([k, v]) => { if (M[k] && (v == 'm' || v == 'r')) n.mastery[k] = v }); Object.entries(d.wrong).forEach(([k, v]) => { if (M[k] && Number.isInteger(v) && v > 0) n.wrong[k] = v });
                    n.history = d.history.filter(h => h && [h.date, h.n, h.ok, h.score, h.secs].every(Number.isFinite)); if (!confirm(`Nhập bản sao lưu (${n.history.length} bài kiểm tra) và thay thế dữ liệu hiện tại?`)) return; S = n; save(); R.init = 0; render(); toast('Đã nhập dữ liệu')
                } catch (x) { toast('File sao lưu không hợp lệ.') }
            }; fr.readAsText(t.files[0])
        }
    });
    document.addEventListener('keydown', e => { if (location.hash != '#/review' || /INPUT|SELECT/.test(e.target.tagName)) return; if (e.key == 'ArrowRight') move(1); else if (e.key == 'ArrowLeft') move(-1); else if (e.key == ' ') { e.preventDefault(); ACT.flip() } });
    setInterval(() => { const A = cur(); if (!A || A.done || !A.deadline) return; const left = A.deadline - Date.now(); if (left <= 0) { submit(); toast('Hết giờ — bài đã được nộp tự động.'); if (location.hash == '#/test') render() } else { const el = $('#timer'); if (el) el.textContent = fmt(left) } }, 500);
    window.addEventListener('hashchange', render);
    (async () => {
        let d; try { const r = await fetch('data/vocab.json'); if (!r.ok) throw 0; d = await r.json() } catch (e) { d = window.HSK3_VOCAB }
        if (!d || !Array.isArray(d.words) || !d.words.length) { $('#main').textContent = 'Không tải được dữ liệu từ vựng.'; return }
        W = d.words; META = d.meta || {}; W.forEach(w => M[w.ID] = w); S = Store.load();
        if (S.active && !S.active.done && S.active.deadline && S.active.deadline <= Date.now()) { submit(); toast('Bài đang làm đã hết giờ và được nộp tự động.') }
        if (!Store.ok()) toast('LocalStorage không khả dụng: dữ liệu chỉ lưu tạm.'); render()
    })();
})();
