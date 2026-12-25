const $ = s => document.querySelector(s), A = n => `img/${n}.webp`, has = n => PICS.includes(n), bg = n => `url("${A(n)}")`;
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const pick = a => a[Math.random() * a.length | 0], num = n => n.toLocaleString('ko-KR');
let met = []; try { met = JSON.parse(localStorage.getItem('onbam_met')) || []; } catch (e) {}
const S = { coins: 0, sum: {}, bag: new Set(), views: 5, goal: 5, sec: 793, run: 0, paused: false, over: true, tab: 'about', asking: false };

/* 소리: 방송을 켤 때 같이 켜지고 단추로 끈다. 배경음이 있으면 바람 대신 배경음이 깔린다 */
const SND = n => `snd/${n}.mp3`, on = new Set(); let snd = false, bed;
function sfx(n, v = .7) { if (!snd || document.hidden) return; const a = new Audio(SND(n)); a.volume = v; on.add(a); a.onended = () => on.delete(a); a.play().catch(() => on.delete(a)); }
function hush() { on.forEach(a => a.pause()); on.clear(); }
function sound(v) {
  snd = v; $('#sound').classList.toggle('on', v); $('#sound').setAttribute('aria-label', v ? '소리 끄기' : '소리 켜기');
  if (!bed) { bed = new Audio(SND(BGM || 'wind')); bed.loop = true; bed.volume = BGM ? .24 : .22; }
  if (v) bed.play().catch(() => {}); else { bed.pause(); hush(); }
}
$('#sound').onclick = () => sound(!snd);
document.addEventListener('visibilitychange', () => { if (bed && snd) document.hidden ? bed.pause() : bed.play().catch(() => {}); });

/* 채팅 */
function log(node) { const L = $('#log'), low = L.scrollHeight - L.scrollTop - L.clientHeight < 90; L.append(node); while (L.children.length > 120) L.firstChild.remove(); if (low) L.scrollTop = L.scrollHeight; }
function chat(nick, text, color, cls, badge) { const p = el('p', cls), b = el('b', '', nick); if (color) b.style.color = color; if (badge) p.append(badge); p.append(b, text); log(p); }
const say = (w, t) => chat(WHO[w].nick, t, WHO[w].color, '', regular(w));

/* 닉네임 앞 아이콘. 단골은 후원 순위에 따라 왕관 색이 바뀐다 */
const ICON = {
  crown: '<path d="M3 18h18l1.500-11-5.500 4.500L12 4 7 11.500 1.500 7z"/>', heart: '<path d="M12 20.500C5 15.500 2.500 12 2.500 8.500A5 5 0 0 1 12 6.300a5 5 0 0 1 9.500 2.200c0 3.500-2.500 7-9.500 12z"/>',
  star: '<path d="M12 2.500l2.900 6.300 6.800.800-5 4.700 1.300 6.800-6-3.400-6 3.400 1.300-6.800-5-4.700 6.800-.800z"/>', leaf: '<path d="M11 21v-8C5 13 3 9.500 3 5c5 0 8 2 9 6 1-3 3.500-5 9-5 0 5-3 8-8 8v7z"/>'
};
function badge(kind, cls, name) { const s = el('i', 'bdg ' + cls); s.innerHTML = `<svg viewBox="0 0 24 24">${ICON[kind]}</svg>`; s.title = name; s.setAttribute('role', 'img'); s.setAttribute('aria-label', name); return s; }
function regular(w) { const n = top5().indexOf(w), s = n >= 0 && n < 3 ? badge('crown', 'r' + (n + 1), `후원 ${n + 1}위`) : badge('heart', 'reg', '단골'); s.dataset.w = w; return s; }
function rebadge() { document.querySelectorAll('.bdg[data-w]').forEach(o => { const n = regular(o.dataset.w); if (n.className === o.className) return; if (n.classList.contains('r1')) n.classList.add('pop'); o.replaceWith(n); }); }
const hash = n => [...n].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7);
const fan = (n, t) => { const h = hash(n) % 10; chat(n, t, fanColor(n), 'fan', h < 3 ? badge('star', 'sub2', '오래된 구독자') : h < 6 ? badge('star', 'sub1', '구독자') : h < 8 ? badge('leaf', 'new', '새로 온 시청자') : null); };

/* 일반 시청자. 사람이 많을수록 채팅이 빨라진다 */
let recent = [];
function crowd(kind) { const a = CROWD[kind].filter(x => !recent.includes(x)), x = pick(a.length ? a : CROWD[kind]); recent.push(x); if (recent.length > 45) recent.shift(); fan(pick(FANS), x); }
async function crowdLoop() {
  const id = S.run; try { for (;;) { await wait(S.views < 30 ? 500 : Math.max(300, 2600 - 560 * Math.log10(S.views)) * (.5 + Math.random()), id); if (S.views >= 30) crowd(Math.random() < .5 && CROWD[S.mood] ? S.mood : pick(['common', 'common', 'talk'])); } } catch (e) { if (e !== 'stop') throw e; }
}
const fanColor = n => `hsl(${[...n].reduce((a, c) => a * 7 + c.charCodeAt(0), 3) % 360} 22% 74%)`;
let tt;
function donate(w, n, msg) {
  const c = WHO[w]; S.coins += n; S.sum[w] = (S.sum[w] || 0) + n; money(); rank(); sfx('coin', .55); sfx('glitch', .3);
  const T = $('#toast'), i = el('img'), d = el('div'), p = el('p'), b = el('b', '', c.nick); i.src = A(w + '_face'); i.alt = ''; b.style.color = c.color; p.append(b, ` 님이 ${num(n)}코인을 후원했습니다`); d.append(p, el('strong', '', msg)); T.replaceChildren(i, d); T.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => T.classList.remove('on'), 4000);
  const k = $('#peek'); k.classList.remove('on'); void k.offsetWidth; k.style.backgroundImage = bg(w); k.classList.add('on');
  if (S.views >= 30) for (let i = 0; i < 3; i++) setTimeout(() => S.over || S.paused || crowd('coin'), 500 + i * 550);
  const x = el('div', 'don'), h = el('div'), nn = el('span', '', c.nick); nn.style.color = c.color; h.append(regular(w), nn, el('span', '', num(n))); x.append(h, el('strong', '', msg)); coinPic(x); log(x);
}
const coinPic = r => has('coin') && r.querySelectorAll('.coin').forEach(c => { c.classList.add('pic'); c.style.backgroundImage = bg('coin'); });
function money() { $('#coins').textContent = num(S.coins); if (S.tab === 'shop') shop(); }
const top5 = () => ORDER.filter(w => S.sum[w]).sort((a, b) => S.sum[b] - S.sum[a]);
function rank() { const R = $('#rank'); R.replaceChildren(el('h2', '', '오늘의 후원')); const t = top5(); if (!t.length) R.append(el('div', '', '아직 후원이 없어요')); t.forEach((w, i) => { const d = el('div', i ? '' : 'n1'), n = el('span', '', WHO[w].nick); n.style.color = WHO[w].color; d.append(regular(w), n, el('span', '', num(S.sum[w]))); R.append(d); }); rebadge(); }

/* 방송 진행 */
const wait = (ms, id) => new Promise((ok, no) => { let left = ms; const t = setInterval(() => { if (id !== S.run) { clearInterval(t); no('stop'); } else if (!S.paused && (left -= 100) <= 0) { clearInterval(t); ok(); } }, 100); });
function scene(n) { const e = $('#scene'); e.style.backgroundImage = has(n) ? bg(n) : ''; e.classList.toggle('empty', !has(n)); }
function sub(t, spk) { const s = $('#sub'); s.textContent = spk ? `[${t}]` : t; s.classList.toggle('spk', !!spk); }
const SC = { start: 'place_hospital', left: 'scene_pharmacy', right: 'scene_stairs', end: 'scene_exit' };
async function play(key) {
  const id = S.run; if (SC[key]) scene(SC[key]); S.mood = { mid: 'scare', light_on: 'scare', light_off: 'light_off', end: 'end' }[key] || 'common';
  $('#player').classList.toggle('dark', key === 'light_off');
  if (key === 'mid') S.goal = 340; if (key === 'light_off' || key === 'light_on') S.goal = 1204; if (key === 'end') S.goal = 8872;
  for (const l of SCRIPT[key]) {
    if (l[0] === 'n') { if (key === 'start' && l[1].startsWith('이 층')) scene('scene_fork'); sub(l[1]); await wait(1500 + l[1].length * 48, id); }
    else if (l[0] === 'x') sfx(l[1], l[2]);
    else if (l[0] === 's') { sfx('call', .5); sub(l[1], 1); await wait(2600, id); }
    else if (l[0] === 'c') { say(l[1], l[2]); await wait(1300, id); }
    else if (l[0] === 'r') { fan(l[1], l[2]); await wait(1000, id); }
    else if (l[0] === 'd') { donate(l[1], l[2], l[3]); await wait(2900, id); }
    else if (l[0] === 'ask') { ask(l[1]); return; }
  }
  const nx = { left: 'mid', right: 'mid', still: 'mid', shop: 'mid', light_off: 'end', light_on: 'end' }[key]; if (nx) await play(nx);
}
const go = k => play(k).catch(e => { if (e !== 'stop') throw e; });
function ask(n) {
  const q = ASK[n], K = $('#ask'), d = el('div'); S.asking = true;
  q.o.forEach(([k, t]) => { const b = el('button', '', t); b.onclick = () => { K.classList.remove('on'); S.asking = false; chat('방송 주인', t, '', 'me'); choose(k); }; d.append(b); });
  K.replaceChildren(el('h2', '', q.q), d); K.classList.add('on');
}
function choose(k) {
  if (k === 'bye') return finish(); if (k === 'more') return idle();
  if (k === 'shop') tab('shop');
  if (k === 'light_on' && S.bag.has('charm')) { S.bag.delete('charm'); chat('알림', '주머니 속 부적이 타 버렸다. 등이 따뜻하다.', '', 'sys'); if (S.tab === 'shop') shop(); }
  go(k);
}
async function idle() {
  const id = S.run; S.mood = 'talk'; $('#player').classList.remove('dark'); sub('방송은 계속된다. 끄고 싶을 때 아래 방송 종료를 누르면 된다.'); S.goal = 21000; let q = [], n = 0;
  try { for (;;) { await wait(1900 + Math.random() * 1700, id); if (++n === 3) sub(''); if (n % 7 === 0) { const w = pick(ORDER); donate(w, pick([1000, 2000, 3000]), pick(WHO[w].live)); } else if (n % 2) { const w = pick(ORDER); say(w, pick(WHO[w].live)); } else { if (!q.length) q = [...SCRIPT.idle]; const l = q.shift(); l[0] === 'c' ? say(l[1], l[2]) : fan(l[1], l[2]); } } } catch (e) { if (e !== 'stop') throw e; }
}
function finish() {
  if (S.over) return; S.run++; hush(); S.over = true; S.paused = false; S.asking = false; $('#ask').classList.remove('on'); $('#toast').classList.remove('on'); $('#peek').classList.remove('on'); $('#live').classList.add('off'); $('#live').textContent = '종료'; pauseIcon();
  if (S.views >= 30) for (let i = 0; i < 9; i++) setTimeout(() => S.over && crowd('bye'), 700 + i * 420);
  const w = top5()[0], id = S.run; sub('방송이 종료되었습니다'); $('#player').classList.add('dark'); chat('알림', w ? `방송 종료. 오늘의 후원 1위 ${WHO[w].nick}` : '방송 종료. 오늘은 후원이 없었다.', '', 'sys');
  setTimeout(() => { if (S.run === id) w ? after(w) : again(); }, 2000); show();
}
function again() { sub('찾아온 사람은 없었다'); const K = $('#ask'), b = el('button', '', '방송 다시 켜기'), d = el('div'); b.onclick = start; d.append(b); K.replaceChildren(el('h2', '', '너무 일찍 껐다'), d); K.classList.add('on'); }
function after(w) {
  const c = WHO[w], F = $('#after'), a = el('div', 'art'), t = el('div', 'txt'), L = el('div', 'lines'), b = el('button', 'btn', '다음'); let i = 0;
  sfx('knock', .6); sub(''); a.style.backgroundImage = has('after_' + w) ? bg('after_' + w) : bg(w); F.style.setProperty('--c', c.color);
  if (!met.includes(w)) { met.push(w); try { localStorage.setItem('onbam_met', JSON.stringify(met)); } catch (e) {} if (S.tab === 'people') people(); }
  const step = () => { const p = el('p', i === 0 || i === 2 ? '' : 'say', c.after[i++]); L.append(p); if (i === c.after.length) { b.remove(); const r = el('button', 'btn', '방송 다시 켜기'), g = el('button', 'btn', `${c.name} 자세히 보기`); r.onclick = start; g.onclick = () => profile(w); t.append(r, g, el('p', 'note', met.length < 5 ? `만난 단골 ${met.length} / 5. 다르게 고르면 다른 사람이 찾아와요.` : '단골 다섯을 모두 만났어요.')); } };
  b.onclick = step; t.append(el('small', '', '방송이 끝난 뒤, 후원 1위가 찾아왔다'), el('h2', '', c.name), L, b); F.replaceChildren(a, t); step(); F.classList.add('on'); $('#player').classList.add('over');
}
function start() {
  S.run++; Object.assign(S, { coins: 0, sum: {}, views: 5, goal: 5, sec: 793, paused: false, over: false, asking: false }); S.bag.clear(); $('#log').replaceChildren(); $('#after').classList.remove('on'); $('#ask').classList.remove('on'); $('#player').classList.remove('over', 'dark'); $('#live').classList.remove('off'); $('#live').textContent = 'LIVE'; pauseIcon(); money(); rank(); show(); chat('알림', '방송을 켰다. 단골 다섯 명이 들어왔다.', '', 'sys'); recent = []; crowdLoop(); go('start');
}
function pauseIcon() { $('#pause').firstElementChild.firstElementChild.setAttribute('d', S.paused ? 'M7 4l13 8-13 8z' : 'M7 5h4v14H7zM14 5h4v14h-4z'); $('#pause').setAttribute('aria-label', S.paused ? '이어 보기' : '일시 정지'); }
$('#pause').onclick = () => { if (!S.over) { S.paused = !S.paused; pauseIcon(); if (S.paused) hush(); } };
$('#stop').onclick = finish;
$('#full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : $('#player').requestFullscreen && $('#player').requestFullscreen();
setInterval(() => {
  if (S.over || S.paused) return; S.sec++; const z = n => String(n).padStart(2, '0'); $('#clock').textContent = `${z(S.sec / 3600 | 0)}:${z((S.sec / 60 | 0) % 60)}:${z(S.sec % 60)}`;
  if (S.goal > 5) S.views = S.views < S.goal ? Math.min(S.goal, S.views + Math.ceil((S.goal - S.views) * .16)) : Math.max(5, S.views + (Math.random() * 21 | 0) - 10); $('#views').textContent = num(S.views);
}, 1000);
$('#player').addEventListener('pointermove', e => { const r = $('#player').getBoundingClientRect(), b = $('#beam').style; b.setProperty('--x', e.clientX - r.left + 'px'); b.setProperty('--y', e.clientY - r.top + 'px'); });
$('#form').onsubmit = e => {
  e.preventDefault(); const v = $('#say').value.trim(); if (!v) return; $('#say').value = ''; chat('방송 주인', v, '', 'me'); $('#log').scrollTop = 1e9;
  if (S.over) return; const id = S.run, w = ORDER.find(k => [WHO[k].name, WHO[k].name.slice(1), WHO[k].nick, WHO[k].nick.slice(-2)].some(n => v.includes(n))) || pick(ORDER);
  setTimeout(() => { if (S.run === id) say(w, pick(WHO[w].reply)); }, 900 + Math.random() * 900); if (S.views >= 30) setTimeout(() => S.run === id && crowd('owner'), 500);
};
$('#follow').onclick = e => { const on = e.target.classList.toggle('on'); e.target.textContent = on ? '구독 중' : '구독'; if (on && !S.over) say('wolf', '구독자 늘었다!!!'); };
$('#wallet').onclick = () => { tab('shop'); $('#tabs').scrollIntoView({ behavior: 'smooth' }); };

/* 아래 탭 */
const TABS = { about: ['방송 소개', about], people: ['단골 다섯', people], places: ['괴담 장소', places], shop: ['상점', shop], clips: ['클립', clips] };
function tab(k) { S.tab = k; show(); }
function show() { const T = $('#tabs'); T.replaceChildren(...Object.entries(TABS).map(([k, [n]]) => { const b = el('button', '', n); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', k === S.tab); b.onclick = () => tab(k); return b; })); TABS[S.tab][1](); }
const P = (...n) => { $('#panel').replaceChildren(...n); coinPic($('#panel')); };
function about() { const d = el('dl', 'about'), u = el('ul', 'tips'); ABOUT.forEach(([a, b]) => d.append(el('dt', '', a), el('dd', '', b))); TIPS.forEach(t => u.append(el('li', '', t))); P(d, u); }
function people() { const g = el('div', 'people'); ORDER.forEach(w => { const c = WHO[w], b = el('button'), i = el('img'), s = el('span'), k = el('small', '', c.nick); i.src = A(w); i.alt = c.name; k.style.color = c.color; s.append(k, el('b', '', c.name)); b.append(i, s); if (met.includes(w)) b.append(el('em', 'met', '만났음')); b.onclick = () => profile(w); g.append(b); }); P(g); }
function card(title, small, len, pic, inner, fn) { const b = el('button', 'card'), t = el('div', 'thumb'); if (pic) t.style.backgroundImage = bg(pic); else t.append(el('div', 'noise'), el('q', '', inner)); if (len) t.append(el('em', '', len)); b.append(t, el('b', '', title), el('small', '', small)); b.onclick = fn; return b; }
function places() { const g = el('div', 'grid'); PLACES.forEach(p => g.append(card(p.name, p.rule, '', has('place_' + p.id) && 'place_' + p.id, p.name, () => place(p)))); P(el('p', 'note', '제보가 들어온 곳들. 어디든 지켜야 할 규칙이 하나씩 있다.' + (S.bag.has('lamp') ? ' 새 손전등으로 벽을 비춰 볼 수 있다.' : '')), g); }
function shop() {
  const g = el('div', 'shop'); ITEMS.forEach(t => { const d = el('div', 'item'), r = el('div', 'price'), own = S.bag.has(t.id), b = el('button', 'btn', own ? '가지고 있음' : '사기'); if (has('item_' + t.id)) { const q = el('div', 'pic'); q.style.backgroundImage = bg('item_' + t.id); d.append(q); } r.append(el('i', 'coin'), num(t.price)); b.disabled = own || S.over || S.coins < t.price; b.onclick = () => buy(t); d.append(el('b', '', t.name), el('p', '', t.text), r, b); g.append(d); });
  P(el('p', 'note', S.over ? '상점은 방송 중에만 열린다.' : '단골 다섯이 보낸 코인으로만 살 수 있다. 산 물건은 주머니에서 나온다.'), g);
}
function buy(t) { if (S.over || S.coins < t.price || S.bag.has(t.id)) return; S.coins -= t.price; S.bag.add(t.id); sfx('shop', .5); money(); chat('알림', `${t.name} 구매 완료. 주머니를 확인하세요.`, '', 'sys'); say(...t.chat); if (t.id === 'exit') setTimeout(finish, 1500); }
function clips() {
  const g = el('div', 'grid'), h = el('div', 'grid'), k = S.bag.has('key'), t = el('h3', '', '비공개 영상'); t.style.marginTop = '34px';
  CLIPS.forEach(c => g.append(card(c.title, WHO[c.who].nick, c.len, c.who, '', () => clip(c)))); g.querySelectorAll('.thumb').forEach(e => { e.style.backgroundPosition = 'center 17%'; });
  SECRET.forEach(c => h.append(card(k ? c.title : '잠긴 영상', k ? '올린 사람 없음' : '낡은 열쇠가 있어야 열린다', c.len, '', k ? c.title : '잠겨 있음', () => k ? clip(c) : S.over || say('judge', '거긴 보지 마.')))); P(g, t, h);
}

/* 자세히 보기 */
const D = $('#dlg'); D.onclick = e => { if (e.target === D) D.close(); };
function open(...n) { const x = el('button', 'x', '닫기'); x.onclick = () => D.close(); D.replaceChildren(x, ...n); if (!D.open) D.showModal(); D.scrollTop = 0; }
function profile(w) { const c = WHO[w], r = el('div', 'prof'), i = el('img'), d = el('div'), n = el('p', 'nick', c.nick), q = el('blockquote', '', c.line), l = el('dl'); i.src = A(w); i.alt = c.name; n.style.color = q.style.color = c.color; [['겉모습', `${c.age}. ${c.look}`], ['말투', c.talk], ['잘하는 것', c.good], ['못하는 것', c.bad], ['수상한 점', c.clue]].forEach(([a, b]) => { const g = el('div'); g.append(el('dt', '', a), el('dd', '', b)); l.append(g); }); d.append(n, el('h2', '', c.name), el('p', '', c.title), q, el('p', '', c.intro), l); r.append(i, d); open(r); }
function place(p) {
  const w = el('div', 'wall'), b = el('div', 'beam'), t = el('div', 'dbody'), m = el('div', 'mail'); if (has('place_' + p.id)) w.style.backgroundImage = bg('place_' + p.id); w.append(el('div', 'noise'), b); let k; if (S.bag.has('lamp')) { k = el('div', 'wr', p.wall); w.append(k); sfx('light', .6); }
  w.onpointermove = w.onpointerdown = e => { const r = w.getBoundingClientRect(); [b, k].forEach(z => { if (z) { z.style.setProperty('--x', e.clientX - r.left + 'px'); z.style.setProperty('--y', e.clientY - r.top + 'px'); } }); };
  m.append(el('small', '', '들어온 제보'), p.mail); t.append(el('h2', '', p.name), el('p', '', p.text), el('p', 'rule', `규칙. ${p.rule}`), m, el('p', 'note', k ? '벽에 무언가 적혀 있다. 손전등을 움직여 보자.' : '벽에 글씨가 있는 것 같은데 어두워서 안 보인다. 상점의 새 손전등이 있으면 보일지도.')); open(w, t);
}
function clip(c) { const t = el('div', 'dbody'); t.append(el('h2', '', c.title), ...c.text.map(x => el('p', '', x))); open(t); }

/* 첫 화면 */
ORDER.forEach(w => { const i = el('i'); i.style.backgroundImage = bg(w); i.style.backgroundPosition = { snake: '86% 18%', sea: '66% 18%', merchant: '58% 18%' }[w] || 'center 18%'; $('#cols').append(i); });
if (has('start_bg')) { $('#gate').classList.add('has'); $('#gate').style.background = `${bg('start_bg')} center/cover`; }
$('#enter').onclick = () => { $('#gate').classList.add('bye'); setTimeout(() => $('#gate').remove(), 900); sound(true); start(); };
scene('place_hospital'); rank(); show(); coinPic(document);
addEventListener('resize', () => { $('#log').scrollTop = 1e9; });

if (CRACK_URL) { $('#crack').href = CRACK_URL; $('#crack').hidden = false; }
