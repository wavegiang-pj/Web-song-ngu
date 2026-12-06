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
  if (store.get('autoTr', false)) recognizeEpisode(ep, true);
  else { liveTr = null; $('#pBtn').hidden = true; $('#pStatus').textContent = ''; }
}
$('#rate').value = String(store.get('rate', 1));
$('#rate').onchange = () => { audio.defaultPlaybackRate = audio.playbackRate = Number($('#rate').value); store.set('rate', Number($('#rate').value)); };
$('#pClose').onclick = () => { trJob++; $('#pBtn').hidden = true; $('#pStatus').textContent = ''; audio.pause(); audio.removeAttribute('src'); audio.load(); $('#player').hidden = true; };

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
  add('📝 Nhận dạng', () => recognizeEpisode(ep));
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

/* ---------- Nhận dạng file âm thanh bằng Gemini (cần khóa API trong Cài đặt) ---------- */
const CHUNK = 10 * 1024 * 1024, MAX_AUDIO = 90 * 1024 * 1024;
let pendingTitle = '';
let trJob = 0, autoRun = false, liveTr = null;
const trMsg = t => {
  if (!autoRun) $('#fileTr').open = true;
  $('#trMsg').textContent = t; $('#pStatus').textContent = autoRun ? t : '';
};
function setTr(title, text, done, i, n) {
  liveTr = { title, text };
  const b = $('#pBtn'); b.hidden = false;
  b.textContent = done || n < 2 ? '📄 Bản chữ' : `📄 Bản chữ (${i}/${n})`;
}
$('#pBtn').onclick = () => liveTr && showTranscript(liveTr.title, liveTr.text);
$('#autoTr').checked = !!store.get('autoTr', false);
$('#autoTr').onchange = e => {
  store.set('autoTr', e.target.checked);
  if (!e.target.checked) { trJob++; $('#pStatus').textContent = ''; }
};
const readB64 = blob => new Promise((ok, fail) => {
  const r = new FileReader();
  r.onload = () => ok(String(r.result).split(',')[1]);
  r.onerror = () => fail(new Error('không đọc được file'));
  r.readAsDataURL(blob);
});
function audioMime(blob, name) {
  const n = (name || '').toLowerCase().split('?')[0], t = blob.type || '';
  if (/\.mp3$/.test(n) || t === 'audio/mpeg' || t === 'audio/mp3') return 'audio/mp3';
  if (/\.wav$/.test(n) || /wav/.test(t)) return 'audio/wav';
  if (/\.(m4a|aac|mp4)$/.test(n) || /aac|mp4|m4a/.test(t)) return 'audio/aac';
  if (/\.ogg$/.test(n) || /ogg/.test(t)) return 'audio/ogg';
  if (/\.flac$/.test(n) || /flac/.test(t)) return 'audio/flac';
  return 'audio/mp3';
}
async function geminiAudio(b64, mime, part, parts) {
  const prompt = 'Transcribe this audio verbatim in its original language. Output only the transcript as plain text, one sentence or short paragraph per line. No timestamps, no commentary, no translation. Write nothing for silence or music.'
    + (part > 0 ? ' This audio is a continuation of a longer recording and may begin in the middle of a word; skip the broken first word.' : '');
  const model = store.get('model', '') || 'gemini-flash-latest';
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': store.get('key', '') },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: mime, data: b64 } }] }], generationConfig: { temperature: 0 } })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error?.message || 'mã ' + r.status);
  return (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim();
}
function showTranscript(title, text) {
  tab('read'); current = null; showFav(); $('#orig').hidden = true;
  render(split(text), title); $('#home').hidden = true;
}
async function transcribe(blob, name, title, cacheKey, job, auto) {
  const cache = store.get('trs', {});
  if (cache[cacheKey]) {
    trMsg('Đã có bản chữ lưu từ lần trước.');
    return auto ? setTr(title, cache[cacheKey], true, 1, 1) : showTranscript(title, cache[cacheKey]);
  }
  if (!store.get('key', '')) return trMsg('Cần khóa Gemini API: vào Cài đặt để nhập khóa.');
  if (blob.size > MAX_AUDIO) return trMsg('File quá lớn (hơn 90 MB).');
  const mime = audioMime(blob, name), n = Math.ceil(blob.size / CHUNK);
  if (n > 1 && mime !== 'audio/mp3') return trMsg('File lớn hơn 10 MB chỉ nhận dạng được khi là MP3. Hãy dùng file MP3.');
  let text = '', failed = false;
  try {
    for (let i = 0; i < n; i++) {
      if (job !== trJob) return;
      trMsg(n > 1 ? `Đang nhận dạng phần ${i + 1}/${n}… (có thể mất vài phút)` : 'Đang nhận dạng… (có thể mất vài phút)');
      const b64 = await readB64(blob.slice(i * CHUNK, (i + 1) * CHUNK, blob.type));
      const piece = await geminiAudio(b64, mime, i, n);
      if (job !== trJob) return;
      text += (text ? '\n' : '') + piece;
      if (auto) setTr(title, text, i + 1 === n, i + 1, n);
    }
  } catch (err) {
    failed = true; if (job !== trJob) return;
    trMsg('Lỗi nhận dạng: ' + err.message + (text ? ' Đã hiện phần nhận dạng được.' : ''));
    if (!text) return;
  }
  if (!text) return trMsg('Không nhận dạng được lời nói trong file.');
  if (job !== trJob) return;
  if (!failed) {
  const keys = Object.keys(cache).slice(-7); const next = {}; keys.forEach(k => next[k] = cache[k]); next[cacheKey] = text; store.set('trs', next);
  }
  if (auto) { if (!failed) trMsg('Bản chữ đã sẵn sàng: bấm “📄 Bản chữ” ở trình phát.'); return; }
  if (!failed) trMsg('Xong. Bản chữ đã hiện ở tab Đọc.');
  showTranscript(title, text);
}
async function recognizeEpisode(ep, auto = false) {
  const job = ++trJob; autoRun = auto; liveTr = null; $('#pBtn').hidden = true;
  pendingTitle = ep.title;
  if (!store.get('trs', {})[ep.url] && !store.get('key', '')) return trMsg('Cần khóa Gemini API: vào Cài đặt để nhập khóa.');
  const open = $('#trOpen'); open.href = ep.url.replace(/^http:/, 'https:'); open.hidden = true;
  if (store.get('trs', {})[ep.url]) return transcribe(null, '', ep.title, ep.url, job, auto);
  trMsg('Đang tải file âm thanh…');
  try {
    const r = await fetch(open.href);
    if (!r.ok) throw new Error();
    if (Number(r.headers.get('content-length') || 0) > MAX_AUDIO) return trMsg('File quá lớn (hơn 90 MB).');
    const blob = await r.blob();
    if (job !== trJob) return;
    await transcribe(blob, ep.url, ep.title, ep.url, job, auto);
  } catch {
    if (job !== trJob) return;
    open.hidden = false;
    trMsg('Máy chủ podcast không cho app tải trực tiếp. Bấm “Mở file âm thanh”, lưu vào Tệp, rồi bấm “Chọn file âm thanh” để nhận dạng.');
  }
}
$('#trFile').onchange = e => {
  const f = e.target.files[0]; e.target.value = '';
  autoRun = false;
  if (f) transcribe(f, f.name, pendingTitle || f.name.replace(/\.[^.]+$/, ''), f.name + ':' + f.size, ++trJob, false);
  pendingTitle = '';
};
