'use strict';
set = Object.assign({ theme: 0, hl: 0, font: 0, rmode: 'highlight', rs: 1 }, set);
Object.assign(S, { view: 'welcome', stack: [], hist: [], cat: 'Semua', q: '', atab: 'books', hf: 'all', pend: null, cover: '', sel: null, lastScan: null, lastSig: '' });
const PDFJS = '/vendor/pdf.min.js', PDFW = '/vendor/pdf.worker.min.js';
const MAMMOTH = 'https://cdn.jsdelivr.net/npm/mammoth@1.9.0/mammoth.browser.min.js';
const THEMES = [['#DCEBFF', '#0B2A5B', 'Biru'], ['#0B2A5B', '#FFFFFF', 'Biru tua'], ['#1F2937', '#F9FAFB', 'Gelap'], ['#FFFFFF', '#111111', 'Putih'], ['#111827', '#FDE68A', 'Hitam dan kuning'], ['#F3E9D2', '#2B2416', 'Krem']];
const HLS = ['#FFC933', '#4ADE80', '#60A5FA', '#C084FC', '#F9A8D4'], FONTS = ['Poppins', 'Lexend', 'Georgia', 'Verdana'];
const TITLES = { welcome: 'BacaKu. Membaca tanpa batas.', login: 'Halaman masuk.', register: 'Halaman daftar.', adash: 'Dasbor admin.', abooks: 'Kelola buku.', abform: 'Form buku.', ausers: 'Kelola pengguna.', auform: 'Form pengguna.', home: 'Beranda.', lib: 'Perpustakaan.', detail: 'Detail buku.', cam: 'Halaman pindai. Tekan tombol kamera untuk memulai.', read: 'Pembaca.', hist: 'Riwayat membaca.', profile: 'Profil.', acc: 'Pengaturan aksesibilitas dan suara.', data: 'Data diri.', pass: 'Ubah password.', help: 'Bantuan.', about: 'Tentang BacaKu.', admin: 'Kelola buku dan pengguna.' };
const NAVU = { home: 'Beranda', lib: 'Perpustakaan', hist: 'Riwayat', profile: 'Profil' }, NAVA = { adash: 'Dasbor', abooks: 'Buku', ausers: 'Pengguna', profile: 'Profil' };
const isAdmin = () => !!S.user && S.user.role === 'admin', navFor = () => isAdmin() ? NAVA : NAVU;
const ADMV = ['adash', 'abooks', 'abform', 'ausers', 'auform'], USRV = ['home', 'lib', 'detail', 'cam', 'read', 'hist'];
const IC = { home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', lib: '<path d="M2 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h8z"/>', hist: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', back: '<path d="M15 5l-7 7 7 7"/>', cam: '<path d="M4 7h3l2-3h6l2 3h3v13H4z"/><circle cx="12" cy="13" r="4"/>', play: '<path d="M7 4l13 8-13 8z" fill="currentColor"/>', pause: '<path d="M7 4h3v16H7zM14 4h3v16h-3z" fill="currentColor"/>', prev: '<path d="M6 5v14M19 5l-9 7 9 7z"/>', next: '<path d="M18 5v14M5 5l9 7-9 7z"/>', scan: '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 12h8"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>', acc: '<circle cx="12" cy="5" r="2"/><path d="M5 9l7 1 7-1M12 10v5l-3 6M12 15l3 6"/>', flip: '<path d="M4 4v6h6M20 20v-6h-6"/><path d="M20 10A8 8 0 0 0 6 6L4 10M4 14a8 8 0 0 0 14 4l2-4"/>', txt: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', admin: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>', ear: '<path d="M4 10a8 8 0 0 1 16 0c0 4-3 5-3 8a3 3 0 0 1-6 0"/>' };
Object.assign(IC, { adash: IC.home, abooks: IC.lib, ausers: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a7 7 0 0 1 4 6"/>', plus: '<path d="M12 5v14M5 12h14"/>' });
const ic = (n, st = '') => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" style="${st}">${IC[n]}</svg>`;
const toast = m => { const t = $('#toast'); t.textContent = m; t.className = 'show'; clearTimeout(toast.h); toast.h = setTimeout(() => { t.className = ''; }, 3000); };
const busy = (on, txt) => { $('#busy').className = on ? 'on' : ''; if (txt) $('#busytxt').textContent = txt; };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const fmtDate = t => { const d = new Date(t); return d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); };
const mins = s => s < 60 ? '< 1 menit' : Math.round(s / 60) + ' menit';
const hue = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
const cover = b => { const h = hue(b.title); return `<div class="cv" style="--g1:hsl(${h} 60% 38%);--g2:hsl(${(h + 40) % 360} 60% 20%)">${b.cover ? `<img src="${esc(b.cover)}" alt="">` : ''}<span>${esc(b.title)}</span></div>`; };
document.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.remove(); }, true);
const bookCard = b => `<button class="book" data-book="${esc(b.id)}" aria-label="Buka buku ${esc(b.title)}, kategori ${esc(b.category)}">${cover(b)}<div class="bt">${esc(b.title)}</div><div class="bc">${esc(b.category)}</div></button>`;
const logo = () => `<div class="logo">${ic('lib')}<div>BacaKu<small>Membaca Tanpa Batas</small></div></div>`;
const head = t => `<div class="top"><button class="rnd" data-back aria-label="Kembali">${ic('back')}</button><h2>${esc(t)}</h2></div>`;
const fld = (id, type, ph, icon, val = '', ac = '') => `<label class="fld">${ic(icon)}<input id="${id}" name="${id}" type="${type}" placeholder="${ph}" aria-label="${ph}" value="${esc(val)}" ${ac ? 'autocomplete="' + ac + '"' : ''}></label>`;
const errBox = () => `<div class="err" id="err" role="alert">${esc(S.err)}</div>`;
const gridHtml = () => { const q = S.q.toLowerCase(), l = S.books.filter(b => (S.cat === 'Semua' || b.category === S.cat) && (b.title + b.author + b.category).toLowerCase().includes(q)); return l.length ? l.map(bookCard).join('') : '<p style="grid-column:1/-1;text-align:center;margin-top:20px">Buku tidak ditemukan. Coba kata kunci lain atau kategori Semua.</p>'; };
const bookMeta = id => S.books.find(b => b.id === id);
const histCover = h => { const b = h.kind === 'book' && bookMeta(h.bookId); return b ? cover(b) : `<div class="cv" style="--g1:#1565C0;--g2:#0B2A5B;align-items:center;justify-content:center">${ic('scan', 'width:26px;height:26px')}</div>`; };

/* ===== Layar ===== */
const V = {
  welcome() { return `<div class="leaf"></div>${logo()}<div style="margin-top:26px"><span class="chip">Teknologi untuk Pendidikan Inklusif</span></div><h1 style="margin:14px 0 8px">Membaca Lebih Mudah, Untuk Semua</h1><p>BacaKu membantu siswa tunanetra dan disleksia membaca buku cetak secara mandiri dengan OCR, text-to-speech, dan finger tracking.</p><div class="ctr" style="margin:26px 0"><div class="badge-ic" style="width:140px;height:140px;background:var(--soft)">${ic('lib', 'width:76px;height:76px')}</div></div><button class="btn" data-go="${S.user ? 'home' : 'register'}">Mulai Membaca</button><div style="height:10px"></div>${S.user ? '' : '<button class="btn ghost" data-go="login">Saya sudah punya akun</button>'}<div class="tiles" style="margin-top:22px">${[['scan', 'OCR', 'Mengenali teks dari buku cetak'], ['ear', 'Text-to-Speech', 'Membaca buku dengan suara'], ['acc', 'Finger Tracking', 'Mengikuti teks yang ditunjuk jari']].map(t => `<div class="card tile">${ic(t[0], 'color:var(--pri)')}<b>${t[1]}</b>${t[2]}</div>`).join('')}</div>`; },
  register() { return `<div class="leaf"></div>${head('')}<div class="ctr">${logo()}</div><h2 style="text-align:center;margin:18px 0 4px">Buat Akun Baru</h2><p style="text-align:center;margin-bottom:16px">Bergabunglah dan mulai membaca sekarang</p><form data-form="register" novalidate>${fld('name', 'text', 'Nama lengkap', 'profile', '', 'name')}${fld('email', 'email', 'Email', 'mail', '', 'email')}${fld('password', 'password', 'Password (min. 8 karakter)', 'lock', '', 'new-password')}${fld('password2', 'password', 'Konfirmasi password', 'lock', '', 'new-password')}${errBox()}<button class="btn">Daftar</button></form><p style="text-align:center;margin-top:14px">Sudah punya akun? <button style="color:var(--pri);font-weight:600" data-go="login">Masuk di sini</button></p>`; },
  login() { return `<div class="leaf"></div>${head('')}<div class="ctr">${logo()}</div><h2 style="text-align:center;margin:18px 0 4px">Selamat Datang Kembali</h2><p style="text-align:center;margin-bottom:16px">Masuk untuk melanjutkan membaca</p><form data-form="login" novalidate>${fld('email', 'email', 'Email', 'mail', '', 'email')}${fld('password', 'password', 'Password', 'lock', '', 'current-password')}${errBox()}<button class="btn">Masuk</button></form><p style="text-align:center;margin-top:14px">Belum punya akun? <button style="color:var(--pri);font-weight:600" data-go="register">Daftar di sini</button></p>`; },
  home() {
    const last = S.hist.find(h => h.kind === 'book');
    return `<div class="leaf"></div>${logo()}<h2 style="margin-top:16px">Halo, ${esc(S.user.name.split(' ')[0])}</h2><p style="margin-bottom:12px">Selamat datang di BacaKu!</p><div class="hero"><div><h3 style="line-height:1.4;margin-bottom:10px">Ayo mulai membaca buku favoritmu!</h3><button class="btn sm" data-nav="lib">Mulai Membaca</button></div><div class="badge-ic">${ic('lib', 'width:38px;height:38px')}</div></div><div style="display:flex;justify-content:space-between;align-items:center;margin:18px 0 8px"><h3>Rekomendasi Buku</h3><button style="color:var(--pri);font-size:.72rem;font-weight:600" data-nav="lib">Lihat semua</button></div><div class="row">${S.books.slice(0, 8).map(bookCard).join('') || '<p>Belum ada buku.</p>'}</div><button class="card li" data-go="cam">${ic('scan', 'color:var(--pri);width:30px;height:30px')}<span class="grow"><h3>Scan dengan Kamera</h3><p style="font-size:.7rem">Arahkan kamera ke halaman buku cetak</p></span></button><button class="card li upload-card" data-act="upfile">${ic('txt', 'color:var(--pri);width:30px;height:30px')}<span class="grow"><h3>Unggah Berkas</h3><p style="font-size:.7rem">Pilih PDF, Word, TXT, atau foto dari HP</p></span></button><input type="file" id="scanf" accept="image/*,.pdf,.txt,.docx" hidden aria-label="Pilih berkas untuk dibaca">${last ? `<button class="card li" data-hopen="${esc(last.key)}">${histCover(last)}<span class="grow"><h3>Lanjutkan Membaca</h3><p style="font-size:.7rem">${esc(last.title)} &middot; halaman ${last.page + 1} dari ${last.total}</p><div class="bar"><i style="width:${Math.round((last.page + 1) / last.total * 100)}%"></i></div></span></button>` : ''}`;
  },
  lib() { const cats = ['Semua', ...new Set(S.books.map(b => b.category))]; return `<div class="leaf"></div>${logo()}<label class="fld" style="margin-top:16px"><input id="q" type="search" placeholder="Cari judul buku..." aria-label="Cari judul buku" value="${esc(S.q)}"></label><div class="row">${cats.map(c => `<button class="chip ${S.cat === c ? 'on' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div><div class="grid" id="grid">${gridHtml()}</div>`; },
  detail() {
    const b = S.sel, h = S.hist.find(x => x.key === 'b:' + b.id);
    return `${head('Detail Buku')}<div style="display:flex;gap:16px"><div style="width:120px;flex:none">${cover(b)}</div><div><h2 style="line-height:1.3">${esc(b.title)}</h2><p>${esc(b.category)}</p></div></div><p style="margin:16px 0">${esc(b.author ? 'Karya ' + b.author + '.' : '')} Buku ini bisa dibacakan halaman demi halaman dengan sorotan kata.</p><button class="btn" data-open="${esc(b.id)}">${h ? 'Lanjutkan (halaman ' + (h.page + 1) + ')' : 'Mulai Membaca'}</button>${h ? `<div style="height:10px"></div><button class="btn ghost" data-open="${esc(b.id)}" data-fresh="1">Mulai dari awal</button>` : ''}<div class="info"><div><p>Penulis</p><h3>${esc(b.author || '-')}</h3></div><div><p>Kategori</p><h3>${esc(b.category)}</h3></div><div><p>Halaman</p><h3>${b.pageCount}</h3></div></div>`;
  },
  cam() {
    return `${head('Pindai Buku')}<p style="margin-bottom:12px">Arahkan kamera ke halaman buku. Setelah teks muncul, arahkan telunjuk atau ketuk satu kata untuk mendengarkan kata itu saja.</p><div class="cam" id="camwrap"><video id="vid" playsinline muted aria-label="Pratinjau kamera"></video><canvas id="ov" aria-label="Ketuk kotak kata untuk membacanya"></canvas><div class="frame"></div><div class="pill">Arahkan telunjuk ke kata</div></div><div class="stat" id="stat" role="status">Gunakan tombol kamera untuk memulai.</div><div class="dock"><button data-act="readscan" aria-label="Buka hasil pindai">${ic('txt')}Hasil Pindai</button><button class="shutter" data-act="shutter" aria-label="Mulai kamera atau pindai ulang">${ic('cam', 'width:30px;height:30px')}</button><button data-act="camflip" aria-label="Ganti kamera">${ic('flip')}Ganti Kamera</button></div><div class="wrap" style="margin-top:14px"><button class="opt" id="bmode" data-act="mode">${modeLabel()}</button><button class="opt" data-act="readpage">Baca seluruh halaman</button><button class="opt" data-act="camstop">Berhenti</button><button class="opt upload-button" data-act="upfile">${ic('txt')} Unggah berkas dari HP</button><input type="file" id="scanf" accept="image/*,.pdf,.txt,.docx" hidden aria-label="Pilih berkas untuk dibaca"></div><div class="note">Berkas yang didukung: PDF, Word (.docx), TXT, dan foto JPG/PNG/WEBP. Hasil unggahan akan dibuka pada halaman pembaca. Saat memakai kamera, pastikan halaman terang dan rata. Arahkan telunjuk saja ke kata dan tahan sekitar satu detik. Jika pelacakan jari kurang stabil, ketuk kotak kata pada layar.</div>`;
  },
  read() {
    const th = THEMES[set.theme];
    return `${head(D.title)}<div class="read" id="read" style="--rbg:${th[0]};--rink:${th[1]};--rs:${set.rs};--ff:${FONTS[set.font]};--hl:${HLS[set.hl]}" aria-label="Isi bacaan">${pageHtml()}</div><div class="pg"><button class="opt" data-act="pgprev">Sebelumnya</button><span id="pgl">Halaman ${D.page + 1} dari ${D.pages.length}</span><button class="opt" data-act="pgnext">Berikutnya</button></div><p style="margin-top:12px">${ic('ear', 'width:16px;height:16px;vertical-align:middle')} Kata aktif: <b id="curw" aria-live="polite">-</b></p><div class="ctrl"><button class="rnd" data-act="sprev" aria-label="Kalimat sebelumnya">${ic('prev')}</button><button class="rnd big" id="pp" data-act="toggle" aria-label="Putar">${ic('play', 'width:30px;height:30px')}</button><button class="rnd" data-act="snext" aria-label="Kalimat berikutnya">${ic('next')}</button></div><div class="card" style="padding:16px"><h3>Kecepatan Suara</h3><input type="range" data-set="rate" min="0.5" max="1.5" step="0.05" value="${set.rate}" aria-label="Kecepatan suara"><h3 style="margin:12px 0 8px">Mode Baca</h3><div class="wrap">${[['teks', 'Teks'], ['highlight', 'Highlight'], ['kata', 'Per Kata']].map(m => `<button class="opt ${set.rmode === m[0] ? 'on' : ''}" data-rm="${m[0]}" aria-pressed="${set.rmode === m[0]}">${m[1]}</button>`).join('')}</div></div><p style="margin-top:10px">Ketuk satu kata untuk mendengarkan kata tersebut saja. Gunakan tombol putar untuk membaca berurutan dan tombol halaman untuk berpindah halaman.</p>`;
  },
  hist() {
    const l = S.hist.filter(h => S.hf === 'all' || h.kind === S.hf);
    return `<div class="leaf"></div>${head('Riwayat Membaca')}<div class="wrap" style="margin-bottom:14px">${[['all', 'Semua'], ['book', 'Buku'], ['scan', 'Scan']].map(c => `<button class="chip ${S.hf === c[0] ? 'on' : ''}" data-hf="${c[0]}">${c[1]}</button>`).join('')}</div>${l.length ? l.map(h => `<div class="card li" style="padding:10px"><button class="li grow" style="margin:0;padding:0" data-hopen="${esc(h.key)}" aria-label="Buka ${esc(h.title)}">${histCover(h)}<span class="grow"><h3>${esc(h.title)}</h3><p style="font-size:.7rem">${fmtDate(h.ts)} &bull; ${mins(h.secs)}${h.kind === 'book' || h.total > 1 ? ' &bull; hal. ' + (h.page + 1) + '/' + h.total : ''}</p>${h.kind === 'book' || h.total > 1 ? `<div class="bar"><i style="width:${Math.round((h.page + 1) / h.total * 100)}%"></i></div>` : ''}</span></button><button class="rnd" style="width:38px;height:38px" data-hdel="${esc(h.key)}" aria-label="Hapus dari riwayat">${ic('x', 'width:16px;height:16px')}</button></div>`).join('') + '<button class="btn ghost" data-act="hclear">Hapus semua riwayat</button>' : '<p style="text-align:center;margin-top:40px">Belum ada riwayat. Buka buku atau unggah berkas untuk mulai membaca.</p>'}`;
  },
  profile() {
    const u = S.user, mi = (g, i, t) => `<button class="menu" data-go="${g}">${ic(i)}${t}</button>`;
    return `<div class="leaf"></div>${head('Profil')}<div style="display:flex;align-items:center;gap:14px;margin-bottom:20px"><div class="badge-ic" style="width:64px;height:64px;background:var(--soft)">${ic('profile', 'width:30px;height:30px')}</div><div><h2>${esc(u.name)}</h2><p>${esc(u.email)} &middot; <span class="badge">${u.role === 'admin' ? 'Admin' : 'Pengguna'}</span></p></div></div>${mi('data', 'profile', 'Data Diri')}${mi('pass', 'lock', 'Ubah Password')}${u.role === 'admin' ? '' : mi('acc', 'acc', 'Pengaturan Aksesibilitas')}${mi('help', 'help', 'Bantuan')}${mi('about', 'info', 'Tentang BacaKu')}<button class="btn red" style="margin-top:8px" data-act="logout">Keluar</button>`;
  },
  acc() {
    const chips = (k, arr, cur, lab) => `<div class="wrap">${arr.map(x => `<button class="opt ${cur == x[0] ? 'on' : ''}" data-${k}="${x[0]}" aria-pressed="${cur == x[0]}" ${lab ? `aria-label="${lab} ${x[1]}"` : ''} style="${k === 'font' ? 'font-family:' + FONTS[x[0]] : ''}">${x[1]}</button>`).join('')}</div>`;
    const th = THEMES[set.theme], vo = TTS.list.map(v => `<option value="${esc(v.name)}" ${TTS.voice && TTS.voice.name === v.name ? 'selected' : ''}>${esc(v.name)}</option>`).join('');
    const rg = (k, l, mn, mx, st) => `<span class="lab">${l}</span><input type="range" data-set="${k}" min="${mn}" max="${mx}" step="${st}" value="${set[k]}" aria-label="${l}">`;
    return `${head('Pengaturan Aksesibilitas')}<span class="lab">Ukuran Teks</span>${chips('rs', [[0.9, 'A-'], [1, 'A'], [1.3, 'A+'], [1.6, 'A++']], set.rs, 'Ukuran')}<span class="lab">Kontras</span><div class="wrap">${THEMES.map((t, i) => `<button class="dot ${set.theme === i ? 'on' : ''}" data-theme="${i}" style="background:${t[0]}" aria-label="Kontras ${t[2]}"></button>`).join('')}</div><span class="lab">Warna Highlight</span><div class="wrap">${HLS.map((c, i) => `<button class="dot ${set.hl === i ? 'on' : ''}" data-hl="${i}" style="background:${c}" aria-label="Warna highlight ${i + 1}"></button>`).join('')}</div><span class="lab">Jenis Huruf</span>${chips('font', FONTS.map((f, i) => [i, f]), set.font)}<span class="lab">Mode Baca</span>${chips('rm', [['teks', 'Teks'], ['highlight', 'Highlight'], ['kata', 'Per Kata']], set.rmode)}<span class="lab">Mode Jari di Kamera</span>${chips('fm', [['kata', 'Per kata'], ['baris', 'Per baris']], set.mode)}<div class="read" style="margin-top:14px;--rbg:${th[0]};--rink:${th[1]};--rs:${set.rs};--ff:${FONTS[set.font]};--hl:${HLS[set.hl]}"><span class="w">Laut</span> adalah <span class="w won">rumah</span> bagi banyak makhluk hidup.</div><h2 style="margin-top:22px">Suara</h2>${TTS.list.length ? '' : '<div class="note">Suara bahasa Indonesia belum ditemukan. Coba Microsoft Edge, atau pasang suara Indonesia di pengaturan sistem, lalu muat ulang.</div>'}<span class="lab">Pilih suara</span><label class="fld"><select data-set="voice" aria-label="Pilih suara">${vo || '<option>Suara bawaan</option>'}</select></label>${rg('rate', 'Kecepatan bicara', 0.5, 1.5, 0.05)}${rg('pitch', 'Nada', 0.7, 1.3, 0.05)}${rg('vol', 'Volume', 0.3, 1, 0.1)}<div style="height:12px"></div><button class="btn ghost" data-act="test">Coba suara</button><label class="lab" style="display:flex;gap:10px;align-items:center;margin-top:16px"><input type="checkbox" data-set="guide" ${set.guide ? 'checked' : ''} style="width:22px;height:22px"> Panduan suara aplikasi (matikan jika memakai pembaca layar)</label><label class="lab" style="display:flex;gap:10px;align-items:center"><input type="checkbox" data-set="contrast" ${set.contrast ? 'checked' : ''} style="width:22px;height:22px"> Kontras tinggi seluruh aplikasi</label>`;
  },
  data() { return `${head('Data Diri')}<form data-form="data" novalidate>${fld('name', 'text', 'Nama lengkap', 'profile', S.user.name, 'name')}<label class="fld">${ic('mail')}<input value="${esc(S.user.email)}" disabled aria-label="Email"></label><div style="height:8px"></div>${errBox()}<button class="btn">Simpan</button></form>`; },
  pass() { return `${head('Ubah Password')}<form data-form="pass" novalidate>${fld('current', 'password', 'Password saat ini', 'lock', '', 'current-password')}${fld('password', 'password', 'Password baru (min. 8 karakter)', 'lock', '', 'new-password')}${errBox()}<button class="btn">Ubah password</button></form>`; },
  help() { return `${head('Bantuan')}${['Teks tidak terbaca: dekatkan buku sampai tulisan memenuhi bingkai, tambah cahaya, ratakan halaman, lalu gunakan tombol kamera untuk memindai ulang.', 'Telunjuk tidak terdeteksi: pastikan telunjuk terlihat utuh di kamera, tekuk jari lainnya, arahkan ke kotak kata, dan tahan sebentar. Kamu juga bisa mengetuk kotak kata pada layar.', 'Ingin membaca berkas: pilih Unggah Berkas, lalu pilih PDF, Word (.docx), TXT, atau foto dari perangkat.', 'Kamera tidak tersedia: izinkan akses kamera di browser. Saat dibuka dari HP, website harus menggunakan HTTPS.', 'Suara tidak keluar atau kurang jelas: cek volume perangkat, pilih suara lain di Pengaturan Aksesibilitas, atau coba browser yang mendukung Web Speech API.'].map(t => `<div class="card" style="padding:14px;margin-bottom:10px"><p style="color:var(--navy)">${t}</p></div>`).join('')}`; },
  about() { return `${head('Tentang BacaKu')}<div class="ctr">${logo()}</div><p style="margin:16px 0;text-align:center">BacaKu hadir untuk mewujudkan pendidikan yang lebih inklusif, di mana setiap anak memiliki kesempatan yang sama untuk belajar dan bermimpi.</p><div class="note">Prototipe pengembangan. Manfaatnya masih perlu diuji bersama pengguna. BacaKu bukan alat diagnosis atau terapi disleksia dan bukan pengganti materi braille.</div>`; },
  adash() {
    const st = S.stats || {}, card = (n, l) => `<div class="card" style="padding:14px 6px;text-align:center"><h1>${n}</h1><p style="font-size:.7rem">${l}</p></div>`;
    return `<div class="leaf"></div>${logo()}<h2 style="margin-top:16px">Dasbor Admin</h2><p style="margin-bottom:14px">Kelola buku dan pengguna BacaKu.</p><div class="tiles">${card(st.books || 0, 'Buku')}${card(st.users || 0, 'Pengguna')}${card(st.admins || 0, 'Admin')}</div><div class="tiles" style="margin-top:10px;grid-template-columns:repeat(2,1fr)">${card(st.readers || 0, 'Pengguna yang sudah membaca')}${card(Math.round((st.secs || 0) / 60), 'Menit membaca total')}</div><div style="height:18px"></div><button class="btn" data-anew>Tambah buku</button><div style="height:10px"></div><button class="btn ghost" data-unew>Tambah pengguna</button>`;
  },
  abooks() {
    return `<div class="top"><h2 style="flex:1">Kelola Buku (${S.books.length})</h2><button class="btn sm" data-anew>Tambah</button></div>${S.books.length ? S.books.map(b => `<div class="card li">${cover(b)}<div class="grow"><h3>${esc(b.title)}</h3><p style="font-size:.7rem">${esc(b.category)} &bull; ${b.pageCount} halaman${b.author ? ' &bull; ' + esc(b.author) : ''}</p><div class="wrap" style="margin-top:8px"><button class="btn ghost sm" data-aedit="${esc(b.id)}" aria-label="Ubah ${esc(b.title)}">Ubah</button><button class="btn red sm" data-del="${esc(b.id)}" aria-label="Hapus ${esc(b.title)}">Hapus</button></div></div></div>`).join('') : '<p>Belum ada buku. Tekan Tambah.</p>'}`;
  },
  abform() {
    const e = S.edit;
    return `${head(e ? 'Ubah Buku' : 'Tambah Buku')}<form data-form="book" novalidate><p>${e ? 'Isi buku saat ini: ' + e.pageCount + ' halaman. Kosongkan bagian isi jika tidak ingin menggantinya.' : 'Unggah PDF, Word (.docx), atau TXT, atau tempel teks. Gunakan buku yang boleh kalian bagikan.'}</p>${e && e.preview ? `<div class="note"><b>Cuplikan isi:</b> ${esc(e.preview)}...</div>` : ''}<span class="lab">${e ? 'Ganti isi buku (PDF, DOCX, atau TXT)' : 'File buku (PDF, DOCX, atau TXT)'}</span><label class="fld"><input id="bookf" type="file" accept=".pdf,.txt,.docx,application/pdf,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document" aria-label="File buku"></label><p id="ustat" role="status"></p>${fld('title', 'text', 'Judul', 'lib', e ? e.title : '')}${fld('author', 'text', 'Penulis', 'profile', e ? e.author : '')}${fld('category', 'text', 'Kategori (Cerita, Sains, ...)', 'lib', e ? e.category : '')}<span class="lab">Cover (gambar, opsional)</span><label class="fld"><input id="coverf" type="file" accept="image/*" aria-label="Cover"></label>${e && e.cover ? '<label class="lab" style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="rmcover" style="width:22px;height:22px"> Hapus cover saat ini</label>' : ''}<span class="lab">${e ? 'Atau tempel teks pengganti' : 'Atau tempel teks langsung'}</span><label class="fld"><textarea id="text" name="text" aria-label="Teks buku"></textarea></label>${errBox()}<button class="btn">${e ? 'Simpan perubahan' : 'Simpan buku'}</button></form>`;
  },
  ausers() {
    return `<div class="top"><h2 style="flex:1">Kelola Pengguna (${S.users.length})</h2><button class="btn sm" data-unew>Tambah</button></div>${S.users.map(u => `<div class="card li"><div class="badge-ic" style="width:44px;height:44px;background:var(--soft)">${ic('profile')}</div><div class="grow"><h3>${esc(u.name)} <span class="badge">${u.role === 'admin' ? 'Admin' : 'Pengguna'}</span></h3><p style="font-size:.7rem;word-break:break-all">${esc(u.email)}</p><div class="wrap" style="margin-top:8px"><button class="btn ghost sm" data-uedit="${esc(u.id)}" aria-label="Ubah ${esc(u.name)}">Ubah</button>${u.id === S.user.id ? '' : `<button class="btn red sm" data-deluser="${esc(u.id)}" aria-label="Hapus pengguna ${esc(u.name)}">Hapus</button>`}</div></div></div>`).join('')}`;
  },
  auform() {
    const u = S.uedit;
    return `${head(u ? 'Ubah Pengguna' : 'Tambah Pengguna')}<form data-form="user" novalidate>${fld('name', 'text', 'Nama lengkap', 'profile', u ? u.name : '')}${fld('email', 'email', 'Email', 'mail', u ? u.email : '')}<span class="lab">Peran</span><label class="fld"><select id="role" name="role" aria-label="Peran"><option value="user" ${!u || u.role === 'user' ? 'selected' : ''}>Pengguna</option><option value="admin" ${u && u.role === 'admin' ? 'selected' : ''}>Admin</option></select></label>${fld('password', 'password', u ? 'Password baru (kosongkan jika tidak diganti)' : 'Password (min. 8 karakter)', 'lock', '', 'new-password')}${errBox()}<button class="btn">${u ? 'Simpan perubahan' : 'Buat pengguna'}</button></form>`;
  }
};
const modeLabel = () => 'Mode jari: ' + (set.mode === 'kata' ? 'per kata' : 'per baris');
function render() { const a = $('#app'), NV = navFor(); a.className = NV[S.view] ? '' : 'nonav'; a.innerHTML = `<div class="screen"><main id="main" tabindex="-1">${V[S.view]()}</main></div>` + (NV[S.view] ? `<nav class="nav" aria-label="Menu utama">${Object.keys(NV).map(k => `<button data-nav="${k}" class="${S.view === k ? 'on' : ''}" ${S.view === k ? 'aria-current="page"' : ''}>${ic(k)}${NV[k]}</button>`).join('')}</nav>` : ''); }
function leave() { if (S.view === 'cam') camStop(); if (S.view === 'read' && D) pause(); stopRead(); }
function go(v, msg, isBack) { if (S.user) { if (isAdmin() && USRV.includes(v)) v = 'adash'; else if (!isAdmin() && ADMV.includes(v)) v = 'home'; } leave(); if (!isBack && S.view !== v && !['welcome', 'login', 'register'].includes(S.view)) S.stack.push(S.view); S.view = v; S.err = ''; render(); const m = $('#main'); if (m) m.focus(); window.scrollTo(0, 0); TTS.guide(msg || TITLES[v]); }
function goBack() { go(S.stack.pop() || (S.user ? 'home' : 'welcome'), null, true); }
const nav = v => { S.stack = []; go(v); };
async function loadData() {
  if (isAdmin()) { const [b, u, st] = await Promise.all([api('/api/books'), api('/api/users'), api('/api/stats')]); S.books = b.books; S.users = u.users; S.stats = st; S.hist = []; return; }
  const [b, h] = await Promise.all([api('/api/books'), api('/api/history')]); S.books = b.books; S.hist = h.history;
}
const upsertHist = e => { S.hist = [e, ...S.hist.filter(x => x.key !== e.key)].sort((a, b) => b.ts - a.ts); };

/* ===== Pembaca (buku, PDF, hasil pindai) ===== */
let D = null; const P = { playing: false, t0: 0 };
function pageHtml() {
  const t = D.pages[D.page] || '';
  D.sents = (t.match(/[^.!?\n]+[.!?]*/g) || [t]).map(x => x.trim()).filter(Boolean).map(x => x.split(/\s+/)).flatMap(ws => { const o = []; for (let i = 0; i < ws.length; i += 25) o.push(ws.slice(i, i + 25)); return o; });
  D.idx = Math.max(0, Math.min(D.idx, D.sents.length - 1));
  return D.sents.map((ws, i) => `<span class="s" data-s="${i}">${ws.map((w, j) => `<button class="w" type="button" data-w="${j}" data-word-s="${i}" data-word-j="${j}" aria-label="Baca kata ${esc(w)}">${esc(w)}</button>`).join(' ')}</span>`).join(' ');
}
function mark(s, j, sc, forceWord = false) {
  document.querySelectorAll('.son,.won').forEach(e => e.classList.remove('son', 'won'));
  const se = document.querySelector('.s[data-s="' + s + '"]'); if (!se) return;
  if (set.rmode === 'highlight') se.classList.add('son');
  const w = j >= 0 && (forceWord || set.rmode !== 'teks') ? se.querySelector('.w[data-w="' + j + '"]') : null;
  if (w) { w.classList.add('won'); const c = $('#curw'); if (c) c.textContent = w.textContent; }
  if (sc !== false) (w || se).scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
const upd = () => { const b = $('#pp'); if (b) { b.innerHTML = ic(P.playing ? 'pause' : 'play', 'width:30px;height:30px'); b.setAttribute('aria-label', P.playing ? 'Jeda' : 'Putar'); } };
function repage() { $('#read').innerHTML = pageHtml(); $('#pgl').textContent = 'Halaman ' + (D.page + 1) + ' dari ' + D.pages.length; $('#read').scrollTop = 0; }
async function flush() {
  if (!D || !D.key) return; const d0 = D, now = Date.now(), secs = P.t0 ? Math.round((now - P.t0) / 1000) : 0; P.t0 = P.playing ? now : 0;
  try { const r = await api('/api/history', { method: 'POST', body: { key: D.key, kind: D.kind, bookId: D.bookId || '', title: D.title, page: D.page, idx: D.idx, total: D.pages.length, secs, text: D.kind === 'scan' && !D.saved ? D.full : undefined } }); upsertHist(r.entry); d0.saved = true; } catch (e) {}
}
setInterval(() => { if (P.playing) flush(); }, 20000);
function play(fs) {
  if (!D || !D.sents.length) return; if (fs === undefined) fs = D.idx; D.idx = fs; P.playing = true; P.t0 = Date.now(); upd(); flush();
  const SS = D.sents, done = () => { if (D.page < D.pages.length - 1) { D.page++; D.idx = 0; repage(); play(0); } else { P.playing = false; D.idx = 0; upd(); flush(); } };
  if (set.rmode === 'kata') { const items = [], map = []; for (let s = fs; s < SS.length; s++) SS[s].forEach((w, j) => { items.push(w); map.push([s, j]); }); readSeq(items, k => { D.idx = map[k][0]; mark(map[k][0], map[k][1]); }, done); }
  else readSeq(SS.slice(fs).map(x => x.join(' ')), k => { D.idx = fs + k; mark(D.idx, -1); }, done, (k, e) => { if (set.rmode !== 'highlight' || (e.name && e.name !== 'word')) return; const ws = SS[fs + k]; let o = 0, j = 0; for (let i = 0; i < ws.length; i++) { if (o <= e.charIndex) j = i; o += ws[i].length + 1; } mark(fs + k, j, false); });
}
function speakSelectedWord(s, j) {
  const word = D && D.sents && D.sents[s] && D.sents[s][j];
  if (!word) return;
  stopRead();
  P.playing = false;
  P.t0 = 0;
  D.idx = s;
  upd();
  mark(s, j, true, true);
  TTS.say(word);
  flush();
}
function pause() { stopRead(); P.playing = false; upd(); flush(); }
function jump(d) { if (!D) return; D.idx = Math.max(0, Math.min(D.sents.length - 1, D.idx + d)); P.playing ? play(D.idx) : mark(D.idx, -1); }
function pgmove(d) { const n = D.page + d; if (n < 0 || n >= D.pages.length) return TTS.guide(d < 0 ? 'Ini halaman pertama.' : 'Ini halaman terakhir.'); const was = P.playing; stopRead(); D.page = n; D.idx = 0; repage(); TTS.guide('Halaman ' + (n + 1)); if (was) setTimeout(() => play(0), 900); else { P.playing = false; upd(); flush(); } }
async function openBook(id, fresh) {
  busy(1, 'Membuka buku...');
  try { const { book } = await api('/api/books/' + id), h = fresh ? null : S.hist.find(x => x.key === 'b:' + id); D = { key: 'b:' + id, kind: 'book', bookId: id, title: book.title, pages: book.pages, page: 0, idx: 0 }; if (h && h.page < book.pages.length) { D.page = h.page; D.idx = h.idx; } P.playing = false; P.t0 = 0; go('read', 'Membuka ' + book.title + (h ? ', melanjutkan dari halaman ' + (D.page + 1) : '') + '. Tekan tombol putar.'); }
  catch (e) { toast(e.message); } busy(0);
}
function openScan(entry, msg) {
  const text = entry ? entry.text : S.lastScan && S.lastScan.text, key = entry ? entry.key : S.lastScan && S.lastScan.key;
  if (!text) { toast('Belum ada hasil pindai. Pindai halaman buku dulu.'); TTS.guide('Belum ada hasil pindai. Pindai halaman buku dulu.'); return; }
  const he = entry || S.hist.find(x => x.key === key), pages = text.length > 2500 ? splitText(text) : [text];
  D = { key, kind: 'scan', title: he && he.title ? he.title : 'Hasil Pindai', pages, page: he ? Math.min(he.page || 0, pages.length - 1) : 0, idx: 0, full: text, saved: !!entry };
  P.playing = false; P.t0 = 0; go('read', msg || 'Hasil pindai. Tekan tombol putar.');
}
function openHist(key) { const h = S.hist.find(x => x.key === key); if (!h) return; h.kind === 'book' ? openBook(h.bookId) : openScan(h); }
CAM.onScan = ws => {
  if (ws.length < 3) return; const ls = [...new Set(ws.map(w => w.l))], text = ls.map(l => ws.filter(w => w.l === l).map(w => w.t).join(' ')).join('\n'), sig = text.slice(0, 80);
  if (sig === S.lastSig) return; S.lastSig = sig; S.lastScan = { key: 's:' + Date.now().toString(36), text };
  api('/api/history', { method: 'POST', body: { key: S.lastScan.key, kind: 'scan', title: 'Pindai: ' + text.replace(/\s+/g, ' ').slice(0, 32), text, page: 0, idx: 0, total: 1, secs: 0 } }).then(r => upsertHist(r.entry)).catch(() => {});
};

/* ===== Admin: upload buku utuh ===== */
function splitText(t) { const out = []; let cur = ''; t.replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+/).forEach(s => { if ((cur + ' ' + s).length > 2500 && cur) { out.push(cur); cur = s; } else cur = cur ? cur + ' ' + s : s; }); if (cur) out.push(cur); return out; }
async function parseBook(f) {
  const ext = f.name.split('.').pop().toLowerCase();
  if (f.size > 25e6) throw new Error('Berkas terlalu besar. Maksimal 25 MB.');
  if (ext === 'txt') return { pages: splitText(await f.text()), cover: '' };
  if (ext === 'docx') {
    await loadScript(MAMMOTH);
    const result = await mammoth.extractRawText({ arrayBuffer: await f.arrayBuffer() });
    const pages = splitText(result.value || '');
    if (!pages.length || pages.join('').length < 10) throw new Error('Teks Word tidak ditemukan. Periksa isi dokumen.');
    return { pages, cover: '' };
  }
  if (ext !== 'pdf') throw new Error('Format belum didukung. Gunakan PDF, DOCX, atau TXT.');
  await loadScript(PDFJS); pdfjsLib.GlobalWorkerOptions.workerSrc = PDFW;
  const pdf = await pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise, pages = []; let cov = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    busy(1, 'Membaca halaman ' + i + ' dari ' + pdf.numPages + '...'); const p = await pdf.getPage(i), c = await p.getTextContent(); let y = null, s = '';
    c.items.forEach(it => { const yy = it.transform[5]; if (y !== null && Math.abs(yy - y) > 3) s += ' '; s += it.str; y = yy; }); pages.push(s.replace(/\s+/g, ' ').trim());
    if (i === 1) { try { const vp = p.getViewport({ scale: 360 / p.getViewport({ scale: 1 }).width }), cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height; await p.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise; cov = cv.toDataURL('image/jpeg', 0.75); } catch (e) {} }
  }
  if (pages.join('').length < 50) throw new Error('PDF ini tampaknya hasil scan tanpa teks digital. Gunakan menu Scan untuk mengenali teks dari halaman PDF atau foto.');
  return { pages: pages.filter(Boolean), cover: cov };
}
const fileToCover = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = 360; c.height = 480; const x = c.getContext('2d'), s = Math.max(360 / im.width, 480 / im.height), w = im.width * s, h = im.height * s; x.drawImage(im, (360 - w) / 2, (480 - h) / 2, w, h); ok(c.toDataURL('image/jpeg', 0.8)); }; im.onerror = () => no(new Error('Gambar tidak valid.')); im.src = r.result; }; r.onerror = () => no(new Error('Gagal membaca file.')); r.readAsDataURL(f); });

/* ===== Scan: unggah berkas (foto, PDF, TXT) -> masuk Riwayat, bukan Perpustakaan ===== */
const SCAN_MAX = 100000;
async function ocrReady(psm) { await loadScript(TESS); if (!WORKER) { WORKER = await Tesseract.createWorker('ind'); } await WORKER.setParameters({ tessedit_pageseg_mode: psm, preserve_interword_spaces: '1' }); }
async function imgCanvas(f, max = 2200) {
  const bm = await createImageBitmap(f), s = Math.min(1, max / Math.max(bm.width, bm.height)), c = document.createElement('canvas');
  c.width = Math.round(bm.width * s); c.height = Math.round(bm.height * s);
  const x = c.getContext('2d'); x.filter = 'grayscale(1) contrast(1.4) brightness(1.05)'; x.drawImage(bm, 0, 0, c.width, c.height); return c;
}
async function pdfText(f) {
  await loadScript(PDFJS); pdfjsLib.GlobalWorkerOptions.workerSrc = PDFW;
  const pdf = await pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise, out = []; let len = 0;
  for (let i = 1; i <= pdf.numPages && len < SCAN_MAX; i++) {
    busy(1, 'Membaca halaman ' + i + ' dari ' + pdf.numPages + '...'); const p = await pdf.getPage(i), c = await p.getTextContent(); let y = null, s = '';
    c.items.forEach(it => { const yy = it.transform[5]; if (y !== null && Math.abs(yy - y) > 3) s += ' '; s += it.str; y = yy; });
    s = s.replace(/\s+/g, ' ').trim(); out.push(s); len += s.length;
  }
  if (len >= 50) return { text: out.join('\n\n') };
  const n = Math.min(pdf.numPages, 10), parts = []; await ocrReady('3'); // PDF hasil scan: kenali teks dari gambar halaman
  for (let i = 1; i <= n; i++) {
    busy(1, 'Mengenali teks halaman ' + i + ' dari ' + n + '...'); const p = await pdf.getPage(i), vp = p.getViewport({ scale: 2 }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
    await p.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise; parts.push((await WORKER.recognize(c)).data.text);
  }
  return { text: parts.join('\n\n'), note: pdf.numPages > n ? ' Hanya ' + n + ' halaman pertama yang dikenali.' : '' };
}
async function importScan(f) {
  const ext = f.name.split('.').pop().toLowerCase(); let text = '', note = '';
  if (f.size > 25e6) throw new Error('Berkas terlalu besar (maksimal 25 MB).');
  if (CAM.on) camStop();
  busy(1, 'Membaca berkas...');
  try {
    if (ext === 'txt' || f.type === 'text/plain') text = await f.text();
    else if (ext === 'docx' || f.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') { await loadScript(MAMMOTH); const r = await mammoth.extractRawText({ arrayBuffer: await f.arrayBuffer() }); text = r.value || ''; }
    else if (ext === 'pdf' || f.type === 'application/pdf') { const r = await pdfText(f); text = r.text; note = r.note || ''; }
    else if (/^image\//.test(f.type) || /^(jpe?g|png|webp|bmp|gif)$/.test(ext)) { busy(1, 'Mengenali teks pada gambar...'); await ocrReady('3'); text = (await WORKER.recognize(await imgCanvas(f))).data.text; }
    else throw new Error('Format belum didukung. Gunakan foto JPG/PNG/WEBP, PDF, DOCX, atau TXT.');
    text = text.replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();
    if (text.length < 5) throw new Error('Teks tidak ditemukan pada berkas ini. Pastikan tulisannya jelas dan cukup terang.');
    if (text.length > SCAN_MAX) { text = text.slice(0, SCAN_MAX); note += ' Teks dipotong sampai ' + SCAN_MAX.toLocaleString('id-ID') + ' karakter.'; }
    const key = 's:' + Date.now().toString(36), pages = splitText(text);
    busy(1, 'Menyiapkan hasil bacaan...');
    const r = await api('/api/history', { method: 'POST', body: { key, kind: 'scan', title: 'Berkas: ' + f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 40), text, page: 0, idx: 0, total: pages.length, secs: 0 } });
    upsertHist(r.entry); busy(0);
    const msg = 'Berkas berhasil dibaca, ' + pages.length + ' halaman.' + note + ' Tekan tombol putar untuk mendengarkan.'; toast('Berkas siap dibaca.' + note); openScan(r.entry, msg);
  } finally { busy(0); if (WORKER) { try { await WORKER.setParameters({ tessedit_pageseg_mode: '6' }); } catch (e) {} } }
}

/* ===== Event ===== */
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-go],[data-back],[data-nav],[data-act],[data-book],[data-open],[data-word-s],[data-atab],[data-del],[data-deluser],[data-cat],[data-hf],[data-hopen],[data-hdel],[data-rs],[data-theme],[data-hl],[data-font],[data-rm],[data-fm],[data-aedit],[data-anew],[data-uedit],[data-unew]'); if (!t) return; const d = t.dataset;
  try {
    if (d.back !== undefined) goBack();
    else if (d.nav) nav(d.nav);
    else if (d.go) go(d.go);
    else if (d.open) openBook(d.open, !!d.fresh);
    else if (d.book) { S.sel = bookMeta(d.book); go('detail', 'Buku ' + S.sel.title + '. Tekan Mulai Membaca.'); }
    else if (d.wordS !== undefined && d.wordJ !== undefined) speakSelectedWord(+d.wordS, +d.wordJ);
    else if (d.atab) { S.atab = d.atab; render(); }
    else if (d.cat) { S.cat = d.cat; render(); }
    else if (d.hf) { S.hf = d.hf; render(); }
    else if (d.hopen) openHist(d.hopen);
    else if (d.hdel) { await api('/api/history/' + d.hdel, { method: 'DELETE' }); S.hist = S.hist.filter(x => x.key !== d.hdel); render(); }
    else if (d.anew !== undefined) { S.edit = null; S.pend = null; S.cover = ''; go('abform', 'Tambah buku.'); }
    else if (d.aedit) { busy(1, 'Memuat buku...'); try { const { book } = await api('/api/books/' + d.aedit); S.edit = { ...book, preview: (book.pages[0] || '').slice(0, 160) }; delete S.edit.pages; S.pend = null; S.cover = ''; go('abform', 'Ubah buku ' + book.title + '.'); } finally { busy(0); } }
    else if (d.unew !== undefined) { S.uedit = null; go('auform', 'Tambah pengguna.'); }
    else if (d.uedit) { S.uedit = S.users.find(x => x.id === d.uedit); go('auform', 'Ubah pengguna.'); }
    else if (d.del) { if (confirm('Hapus buku ini?')) { await api('/api/books/' + d.del, { method: 'DELETE' }); await loadData(); render(); } }
    else if (d.deluser) { if (confirm('Hapus pengguna ini?')) { await api('/api/users/' + d.deluser, { method: 'DELETE' }); await loadData(); render(); } }
    else if (d.rs) { set.rs = +d.rs; saveSet(); render(); }
    else if (d.theme) { set.theme = +d.theme; saveSet(); render(); }
    else if (d.hl) { set.hl = +d.hl; saveSet(); render(); }
    else if (d.font) { set.font = +d.font; saveSet(); render(); }
    else if (d.fm) { set.mode = d.fm; saveSet(); render(); }
    else if (d.rm) { const was = P.playing; if (was) pause(); set.rmode = d.rm; saveSet(); render(); if (was) play(D.idx); }
    else if (d.act) {
      const a = d.act;
      if (a === 'logout') { leave(); try { await api('/api/logout', { method: 'POST' }); } catch (x) {} try { localStorage.removeItem('bk_token'); } catch (x) {} S.user = null; S.token = null; S.stack = []; S.view = 'welcome'; render(); }
      else if (a === 'shutter') CAM.on ? scan() : camStart();
      else if (a === 'camflip') camFlip();
      else if (a === 'camstop') camStop();
      else if (a === 'readscan') openScan();
      else if (a === 'upfile') { const i = $('#scanf'); if (i) i.click(); }
      else if (a === 'readpage') readPage();
      else if (a === 'mode') { set.mode = set.mode === 'kata' ? 'baris' : 'kata'; saveSet(); $('#bmode').textContent = modeLabel(); TTS.guide(modeLabel()); }
      else if (a === 'toggle') P.playing ? pause() : play();
      else if (a === 'sprev') jump(-1); else if (a === 'snext') jump(1);
      else if (a === 'pgprev') pgmove(-1); else if (a === 'pgnext') pgmove(1);
      else if (a === 'hclear') { if (confirm('Hapus semua riwayat?')) { await api('/api/history', { method: 'DELETE' }); S.hist = []; render(); } }
      else if (a === 'test') TTS.say('Halo, ini suara BacaKu. Semoga terdengar jelas dan nyaman.');
    }
  } catch (err) { toast(err.message); }
});
document.addEventListener('submit', async e => {
  const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault(); const k = f.dataset.form, fd = Object.fromEntries(new FormData(f)), er = $('#err');
  const fail = m => { S.err = m; if (er) er.textContent = m; TTS.guide(m); };
  try {
    if (k === 'login' || k === 'register') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fd.email || '')) return fail('Format email belum benar, contoh: nama@email.com.');
      if ((fd.password || '').length < (k === 'register' ? 8 : 1)) return fail('Password minimal 8 karakter.');
      if (k === 'register' && (fd.name || '').trim().length < 2) return fail('Nama lengkap wajib diisi.');
      if (k === 'register' && fd.password !== fd.password2) return fail('Konfirmasi password harus sama.');
      const d = await api('/api/' + k, { method: 'POST', body: fd }); S.token = d.token; S.user = d.user; try { localStorage.setItem('bk_token', d.token); } catch (x) {}
      await loadData(); S.stack = []; go(isAdmin() ? 'adash' : 'home', isAdmin() ? 'Selamat datang, admin ' + S.user.name + '. Ini dasbor pengelolaan buku dan pengguna.' : 'Selamat datang, ' + S.user.name + '. Pilih buku dari perpustakaan, atau buka Scan untuk membaca buku cetak dengan kamera.');
    } else if (k === 'data') { const r = await api('/api/profile', { method: 'PUT', body: { name: fd.name } }); S.user = r.user; toast('Data diri disimpan.'); TTS.guide('Data diri disimpan.'); }
    else if (k === 'pass') { await api('/api/profile', { method: 'PUT', body: { current: fd.current, password: fd.password } }); f.reset(); toast('Password diubah.'); TTS.guide('Password diubah.'); }
    else if (k === 'book') {
      const e = S.edit, title = (fd.title || '').trim(); if (!title) return fail('Judul wajib diisi.');
      const pages = S.pend ? S.pend.pages : (fd.text || '').trim() ? splitText(fd.text) : null;
      if (!e && !pages) return fail('Pilih file buku atau tempel teksnya.');
      const body = { title, author: fd.author, category: fd.category }; if (pages) body.pages = pages;
      const rm = $('#rmcover'); if (S.cover) body.cover = S.cover; else if (rm && rm.checked) body.cover = ''; else if (!e) body.cover = (S.pend && S.pend.cover) || '';
      busy(1, 'Menyimpan buku...'); try { await api(e ? '/api/books/' + e.id : '/api/books', { method: e ? 'PUT' : 'POST', body }); } finally { busy(0); }
      S.pend = null; S.cover = ''; S.edit = null; await loadData(); S.stack = []; go('abooks', e ? 'Perubahan disimpan.' : 'Buku tersimpan.', true); toast('Tersimpan.');
    } else if (k === 'user') {
      const u = S.uedit; if ((fd.name || '').trim().length < 2) return fail('Nama minimal 2 karakter.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fd.email || '')) return fail('Format email belum benar.');
      if ((!u && (fd.password || '').length < 8) || (u && fd.password && fd.password.length < 8)) return fail('Password minimal 8 karakter.');
      const body = { name: fd.name, email: fd.email, role: fd.role }; if (fd.password) body.password = fd.password;
      await api(u ? '/api/users/' + u.id : '/api/users', { method: u ? 'PUT' : 'POST', body });
      S.uedit = null; await loadData(); S.stack = []; go('ausers', u ? 'Perubahan disimpan.' : 'Pengguna dibuat.', true); toast('Tersimpan.');
    }
  } catch (err) { fail(err.message); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') { S.q = t.value; $('#grid').innerHTML = gridHtml(); return; }
  const k = t.dataset && t.dataset.set; if (!k) return;
  set[k] = t.type === 'checkbox' ? t.checked : t.type === 'range' ? +t.value : t.value; if (k === 'voice') TTS.init(); applySet(); saveSet();
});
document.addEventListener('change', async e => {
  const t = e.target;
  try {
    if (t.id === 'scanf' && t.files[0]) { const f = t.files[0]; t.value = ''; await importScan(f); return; }
    if (t.id === 'coverf' && t.files[0]) { S.cover = await fileToCover(t.files[0]); toast('Cover dipilih.'); }
    if (t.id === 'bookf' && t.files[0]) {
      busy(1, 'Membaca file...'); try { S.pend = await parseBook(t.files[0]); } finally { busy(0); }
      const ti = $('#title'); if (ti && !ti.value) ti.value = t.files[0].name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
      $('#ustat').textContent = S.pend.pages.length + ' halaman terbaca (' + S.pend.pages.join('').length + ' karakter).'; TTS.guide($('#ustat').textContent);
    }
  } catch (err) { S.pend = null; t.value = ''; toast(err.message); TTS.guide(err.message); }
});
// Tidak ada pintasan keyboard khusus; seluruh kontrol utama tersedia sebagai tombol sentuh.
window.addEventListener('pagehide', () => { stopRead(); if (STREAM) STREAM.getTracks().forEach(t => t.stop()); });

/* ===== Mulai ===== */
(async function boot() {
  applySet(); TTS.init();
  if (S.token) { try { S.user = (await api('/api/me')).user; await loadData(); S.view = isAdmin() ? 'adash' : 'home'; } catch (e) { S.token = null; S.view = 'welcome'; } } else S.view = 'welcome';
  render();
})();
