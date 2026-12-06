/* ---------- Podcast: tìm qua iTunes Search API, phát âm thanh, đọc bản chữ song ngữ ---------- */
function jsonp(url) {
  return new Promise((ok, fail) => {
    const cb = 'jp' + Math.random().toString(36).slice(2), s = document.createElement('script');
    const done = () => { clearTimeout(t); delete window[cb]; s.remove(); };
    const t = setTimeout(() => { done(); fail(new Error('quá giờ')); }, 10000);
    window[cb] = d => { done(); ok(d); };
    s.onerror = () => { done(); fail(new Error('lỗi mạng')); };
    s.src = url + '&callback=' + cb; document.head.append(s);
  });
}
async function itunes(path, params) {
  const url = `https://itunes.apple.com/${path}?` + new URLSearchParams(params);
  try { const r = await fetch(url); if (!r.ok) throw 0; return await r.json(); } catch { return jsonp(url); }
}

/* Trình phát nằm trong header nên vẫn chạy khi chuyển tab */
const audio = $('#audio');
let lastSave = 0;
function play(ep) {
  audio.src = ep.url.replace(/^http:/, 'https:');
  $('#pTitle').textContent = ep.title; $('#player').hidden = false;
  const saved = store.get('pos:' + ep.url, 0);
  audio.onloadedmetadata = () => { if (saved > 5 && saved < audio.duration - 10) audio.currentTime = saved; };
  audio.ontimeupdate = () => {
    if (Math.abs(audio.currentTime - lastSave) > 5) { lastSave = audio.currentTime; store.set('pos:' + ep.url, Math.floor(audio.currentTime)); }
  };
  audio.onerror = () => { $('#pTitle').textContent = '⚠ Không phát được: ' + ep.title; };
  audio.defaultPlaybackRate = audio.playbackRate = Number($('#rate').value);
  audio.play().catch(() => {});
}
$('#rate').value = String(store.get('rate', 1));
$('#rate').onchange = () => { audio.defaultPlaybackRate = audio.playbackRate = Number($('#rate').value); store.set('rate', Number($('#rate').value)); };
$('#pClose').onclick = () => { audio.pause(); audio.removeAttribute('src'); audio.load(); $('#player').hidden = true; };

/* Danh sách */
let lastResults = [], podToken = 0;
function podRow(p) {
  const b = el('button', '', 'row podrow'); b.type = 'button';
  const img = el('img'); img.alt = ''; img.width = img.height = 48; img.loading = 'lazy';
  if (/^https:/.test(p.art || '')) img.src = p.art;
  const t = el('div'); t.append(el('b', p.name), el('small', p.artist));
  b.append(img, t); b.onclick = () => openPod(p); return b;
}
function renderHome() {
  podToken++;
  const box = $('#podOut'), favs = store.get('pods', []);
  box.replaceChildren();
  if (lastResults.length) box.append(el('h3', 'Kết quả'), ...lastResults.map(podRow));
  if (favs.length) box.append(el('h3', '★ Podcast yêu thích'), ...favs.map(podRow));
  if (!lastResults.length && !favs.length)
    box.append(el('p', 'Tìm một podcast để bắt đầu. Podcast học ngôn ngữ (BBC Learning English, VOA…) thường có bản chữ trên website, app sẽ dịch bản chữ đó.', 'mute'));
}
window.showPod = () => { if (!$('#podOut').children.length) renderHome(); };
$('#podForm').onsubmit = async e => {
  e.preventDefault();
  const q = $('#podQ').value.trim(); if (!q) return;
  const mine = ++podToken, box = $('#podOut');
  box.replaceChildren(el('p', 'Đang tìm…', 'mute'));
  try {
    const j = await itunes('search', { media: 'podcast', entity: 'podcast', limit: 20, term: q });
    if (mine !== podToken) return;
    lastResults = (j.results || []).map(r => ({ id: r.collectionId, name: r.collectionName, artist: r.artistName, art: r.artworkUrl100 || r.artworkUrl60 }));
    renderHome();
    if (!lastResults.length) box.prepend(el('p', 'Không tìm thấy podcast nào.', 'mute'));
  } catch (err) { if (mine === podToken) box.replaceChildren(el('p', 'Không tìm được: ' + err.message, 'mute')); }
};

/* Danh sách tập */
const SKIP = /(^|\.)(apple\.com|facebook\.com|twitter\.com|x\.com|instagram\.com|tiktok\.com|linkedin\.com)$/i;
function parseEp(e) {
  const doc = new DOMParser().parseFromString(e.description || e.shortDescription || '', 'text/html');
  const links = new Set();
  doc.querySelectorAll('a[href]').forEach(a => links.add(a.getAttribute('href')));
  (doc.body.textContent.match(/https?:\/\/[^\s<>"')]+/g) || []).forEach(u => links.add(u));
  doc.querySelectorAll('br').forEach(b => b.replaceWith('\n'));
  doc.querySelectorAll('p,li,div').forEach(x => x.append('\n'));
  const ok = [...links].filter(u => { try { const h = new URL(u); return /^https?:$/.test(h.protocol) && !SKIP.test(h.hostname); } catch { return false; } }).slice(0, 3);
  return { title: e.trackName, url: e.episodeUrl, text: doc.body.textContent.trim(), links: ok, date: e.releaseDate, mins: Math.round((e.trackTimeMillis || 0) / 60000), page: e.trackViewUrl };
}
function episodeRow(ep) {
  const d = el('div', '', 'item');
  d.append(el('b', ep.title),
    el('div', [ep.date ? new Date(ep.date).toLocaleDateString('vi-VN') : '', ep.mins ? ep.mins + ' phút' : ''].filter(Boolean).join(' · '), 'mute'));
  const add = (label, fn) => { const b = el('button', label, 'mini'); b.onclick = fn; d.append(b); };
  add('▶ Nghe', () => play(ep));
  if (ep.text) add('Mô tả song ngữ', () => {
    tab('read'); current = null; showFav(); $('#orig').hidden = true;
    render(split(ep.text), ep.title); $('#home').hidden = true;
  });
  for (const u of ep.links) add('Chữ từ ' + new URL(u).hostname.replace(/^www\./, ''), () => go(u));
  const a = el('a', '🔎 Tìm bản chữ ↗', 'mini'); a.href = 'https://www.google.com/search?q=' + encodeURIComponent(`"${ep.title}" transcript`); a.target = '_blank'; a.rel = 'noopener'; d.append(a);
  return d;
}
async function openPod(p) {
  const mine = ++podToken, box = $('#podOut'); box.replaceChildren();
  const back = el('button', '← Quay lại', 'mini'); back.onclick = renderHome;
  const fav = el('button', '', 'mini');
  const upd = () => fav.textContent = store.get('pods', []).some(x => x.id === p.id) ? '★ Đã thích' : '☆ Yêu thích';
  fav.onclick = () => { const l = store.get('pods', []); store.set('pods', l.some(x => x.id === p.id) ? l.filter(x => x.id !== p.id) : [p, ...l]); upd(); };
  upd();
  const status = el('p', 'Đang tải danh sách tập…', 'mute');
  box.append(back, fav, el('h3', p.name), status);
  try {
    const j = await itunes('lookup', { id: p.id, media: 'podcast', entity: 'podcastEpisode', limit: 100 });
    if (mine !== podToken) return;
    const eps = (j.results || []).filter(r => r.wrapperType === 'podcastEpisode' && r.episodeUrl).map(parseEp);
    status.textContent = eps.length ? 'Chạm ▶ để nghe. Muốn đọc bản chữ: bấm “Chữ từ …” nếu có, hoặc tìm bản chữ rồi dán địa chỉ vào tab Đọc.' : 'Không có tập nào.';
    box.append(...eps.map(episodeRow));
  } catch (err) { if (mine === podToken) status.textContent = 'Không tải được: ' + err.message; }
}

/* ---------- Live transcript: nhận dạng giọng nói qua micro, dịch từng câu ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null, liveOn = false;
const liveMsg = t => $('#liveMsg').textContent = t;
function liveLang() { return $('#liveLang').value === 'zh-CN' ? 'zh-CN' : 'en'; }
function addLive(text) {
  const lang = liveLang(), out = $('#liveOut');
  const b = el('div', '', 'blk'), src = el('div', '', 'src'), vi = el('div', '…', 'vi'); src.lang = lang;
  for (const [w, isWord] of words(text, lang)) {
    if (!isWord) { src.append(w); continue; }
    const s = el('span', w, 'w'); s.onclick = () => lookup(w, lang, text); src.append(s);
  }
  b.dataset.text = text; b.append(src, vi); out.append(b);
  while (out.children.length > 200) out.firstChild.remove();
  gt(text, lang).then(r => { vi.textContent = r.vi; b.dataset.vi = r.vi; }).catch(() => vi.textContent = '⚠ Chưa dịch được');
  b.scrollIntoView({ block: 'end' });
}
function stopLive(msg) {
  liveOn = false; try { rec && rec.stop(); } catch {}
  $('#liveBtn').textContent = 'Bắt đầu'; $('#liveInterim').textContent = '';
  if (msg) liveMsg(msg);
}
function startLive() {
  if (!SR) return liveMsg('Trình duyệt này không hỗ trợ nhận dạng giọng nói.');
  rec = new SR(); rec.lang = $('#liveLang').value; rec.continuous = true; rec.interimResults = true;
  rec.onresult = e => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i], t = r[0].transcript.trim();
      if (r.isFinal) { if (t) addLive(t); } else interim += t + ' ';
    }
    $('#liveInterim').textContent = interim;
  };
  rec.onerror = e => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') stopLive('Chưa được cấp quyền micro hoặc nhận dạng giọng nói. Vào Cài đặt của Safari để cho phép.');
    else if (e.error !== 'no-speech' && e.error !== 'aborted') liveMsg('Lỗi nhận dạng: ' + e.error);
  };
  rec.onend = () => {
    if (!liveOn) return;
    // dịch vụ tự ngắt sau một lúc, nên tự bật lại
    setTimeout(() => { try { rec.start(); } catch { stopLive('Đã dừng. Bấm Bắt đầu để nghe tiếp.'); } }, 300);
  };
  try { rec.start(); liveOn = true; $('#liveBtn').textContent = '⏹ Dừng'; liveMsg('Đang nghe… nói hoặc phát âm thanh gần micro.'); }
  catch (err) { liveMsg('Không bắt đầu được: ' + err.message); }
}
$('#liveBtn').onclick = () => liveOn ? stopLive('Đã dừng.') : startLive();
$('#liveLang').onchange = () => { if (liveOn) { stopLive(); startLive(); } };
$('#liveClr').onclick = () => { $('#liveOut').replaceChildren(); };
$('#liveCopy').onclick = async () => {
  const text = [...$('#liveOut').children].map(b => b.dataset.text + '\n' + (b.dataset.vi || '')).join('\n\n');
  try { await navigator.clipboard.writeText(text); liveMsg('Đã sao chép.'); } catch { liveMsg('Không sao chép được.'); }
};
// tắt micro khi rời tab Podcast hoặc khi app bị ẩn
document.querySelectorAll('nav button').forEach(b => b.addEventListener('click', () => { if (b.dataset.tab !== 'pod') stopLive(); }));
document.addEventListener('visibilitychange', () => { if (document.hidden) stopLive('Đã dừng vì app bị ẩn.'); });
