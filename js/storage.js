const Store = (() => {
    const K = 'hsk3vm.v1'; let mem = null, ok = true; const def = () => ({ mastery: {}, wrong: {}, history: [], active: null });
    return {
        def, ok: () => ok, load() { try { const r = localStorage.getItem(K); return r ? Object.assign(def(), JSON.parse(r)) : def() } catch (e) { ok = false; return mem || def() } },
        save(s) { mem = s; try { localStorage.setItem(K, JSON.stringify(s)) } catch (e) { ok = false } }
    }
})();
