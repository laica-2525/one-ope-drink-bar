/**
 * メインエントリ：ゲーム状態・注文生成・提供判定・UI描画・操作イベント
 */
import { DRINKS, getTitleByScore } from './drinks.js';
import { sound } from './sound.js';
import { RankingManager } from './ranking.js';

const GAME_DURATION = 60.0;
const FEVER_DURATION = 6.0;
const STUN_DURATION = 350;

const ranking = new RankingManager();

const game = {
  running: false,
  timeLeft: GAME_DURATION,
  score: 0,
  combo: 0,
  maxCombo: 0,
  served: 0,
  nonalcServed: 0,
  miss: 0,
  feverLeft: 0,
  lastOrderTriggered: false,
  stunUntil: 0,
  optNoIce: false,
  optMega: false,
  orders: [],
  orderSeq: 0,
  lastFrameTime: 0,
  rafId: null
};

// 注文生成（オプション整合性＋ノンアル系フェイント注文）
function createOrder() {
  game.orderSeq++;
  const elapsed = GAME_DURATION - game.timeLeft;
  const drink = DRINKS[Math.floor(Math.random() * DRINKS.length)];

  const optChance = Math.min(0.45, 0.16 + elapsed * 0.004 + game.combo * 0.008);
  let noIce = false;
  let mega = false;

  if (Math.random() < optChance) {
    if (drink.canNoIce && drink.canMega) {
      const r = Math.random();
      if (r < 0.45) noIce = true;
      else if (r < 0.9) mega = true;
      else { noIce = true; mega = true; }
    } else if (drink.canNoIce) {
      noIce = true;
    } else if (drink.canMega) {
      mega = true;
    }
  }

  const feintChance = elapsed > 6 ? Math.min(0.28, 0.12 + elapsed * 0.0028) : 0.08;
  let isFeint = false;
  let phrase = drink.phrases[Math.floor(Math.random() * drink.phrases.length)];

  if (Math.random() < feintChance) {
    isFeint = true;
    const specialFeints = {
      nonalc_beer: [
        'とりあえず生！……あ、車だった<strong class="text-emerald-700 underline decoration-2">ノンアルビール</strong>で！',
        '生ビール！……いや休肝日だから<strong class="text-emerald-700 underline decoration-2">ノンアルビール</strong>！'
      ],
      nonalc_cassiore: [
        'カシオレ！……あ、<strong class="text-emerald-700 underline decoration-2">ノンアルカシオレ</strong>のやつね！',
        '赤ワイン…じゃなくて甘いの、<strong class="text-emerald-700 underline decoration-2">ノンアルカシオレ</strong>！'
      ],
      ginger_ale: [
        'ハイボール！……と見せかけて<strong class="text-emerald-700 underline decoration-2">ジンジャーエール</strong>！',
        'シュワッと生！……いや<strong class="text-emerald-700 underline decoration-2">ジンジャーエール</strong>で！'
      ],
      oolong: [
        'ハイボールおかわり！……やっぱチェイサーで<strong class="text-emerald-700 underline decoration-2">黒烏龍茶</strong>！',
        '赤ワイン…いや脂っこいから<strong class="text-emerald-700 underline decoration-2">黒烏龍茶</strong>！'
      ]
    };

    if (specialFeints[drink.id] && Math.random() < 0.75) {
      const arr = specialFeints[drink.id];
      phrase = arr[Math.floor(Math.random() * arr.length)];
    } else {
      const others = DRINKS.filter(d => d.id !== drink.id);
      const fakeDrink = others[Math.floor(Math.random() * others.length)];
      const colorCls = drink.category === 'nonalc' ? 'text-emerald-700' : 'text-red-700';
      const feintTemplates = [
        `とりあえず${fakeDrink.name}！…いや、<strong class="${colorCls} underline decoration-2">${drink.name}</strong>で！`,
        `${fakeDrink.name}にしようかな…やっぱり<strong class="${colorCls} underline decoration-2">${drink.name}</strong>！`,
        `${fakeDrink.name}…じゃなくて<strong class="${colorCls} underline decoration-2">${drink.name}</strong>お願い！`
      ];
      phrase = feintTemplates[Math.floor(Math.random() * feintTemplates.length)];
    }
  }

  return { uid: game.orderSeq, drink, noIce, mega, isFeint, phrase };
}

function getCurrentMultiplier() {
  let mult = Math.min(5.0, 1.0 + game.combo * 0.1);
  if (game.feverLeft > 0) mult += 1.0;
  return mult;
}

function startGame() {
  sound.init();
  game.running = true;
  game.timeLeft = GAME_DURATION;
  game.score = 0;
  game.combo = 0;
  game.maxCombo = 0;
  game.served = 0;
  game.nonalcServed = 0;
  game.miss = 0;
  game.feverLeft = 0;
  game.lastOrderTriggered = false;
  game.stunUntil = 0;
  game.optNoIce = false;
  game.optMega = false;
  game.orders = [createOrder(), createOrder(), createOrder(), createOrder()];

  showScreen('play');
  updateOptionButtonsUI();
  renderOrderLane();
  updateHUD();

  const root = document.getElementById('app-root');
  root.classList.remove('fever-active', 'last-order-active');

  game.lastFrameTime = performance.now();
  if (game.rafId) cancelAnimationFrame(game.rafId);
  game.rafId = requestAnimationFrame(gameLoop);
}

function gameLoop(now) {
  if (!game.running) return;
  const dt = Math.min(0.1, (now - game.lastFrameTime) / 1000);
  game.lastFrameTime = now;

  game.timeLeft -= dt;
  if (game.feverLeft > 0) {
    game.feverLeft = Math.max(0, game.feverLeft - dt);
    if (game.feverLeft === 0) {
      document.getElementById('app-root').classList.remove('fever-active');
    }
  }

  if (!game.lastOrderTriggered && game.timeLeft <= 10.0) {
    game.lastOrderTriggered = true;
    document.getElementById('app-root').classList.add('last-order-active');
    sound.playLastOrder();
    showBanner('LAST ORDER!!', '残り10秒・スコア2倍！', 'from-red-600 to-rose-500');
  }

  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    updateHUD();
    finishGame();
    return;
  }

  updateHUD();
  game.rafId = requestAnimationFrame(gameLoop);
}

function finishGame() {
  game.running = false;
  if (game.rafId) cancelAnimationFrame(game.rafId);
  sound.playFinish();

  const root = document.getElementById('app-root');
  root.classList.remove('fever-active', 'last-order-active');

  const totalAttempts = game.served + game.miss;
  const accuracy = totalAttempts > 0 ? Math.round((game.served / totalAttempts) * 100) : 100;
  document.getElementById('res-title').textContent = getTitleByScore(game.score);
  document.getElementById('res-score').textContent = game.score.toLocaleString();
  document.getElementById('res-served').textContent = `${game.served}杯`;
  document.getElementById('res-nonalc-served').textContent = `${game.nonalcServed}杯`;
  document.getElementById('res-max-combo').textContent = `${game.maxCombo}`;
  document.getElementById('res-accuracy').textContent = `${accuracy}%`;
  document.getElementById('input-nickname').value = ranking.savedNickname;
  document.getElementById('btn-submit-score').disabled = false;
  document.getElementById('register-msg').textContent = '';

  showScreen('result');
}

function handleServe(drinkId, eventPos = null) {
  if (!game.running) return;
  const now = performance.now();
  if (now < game.stunUntil) return;

  const currentOrder = game.orders[0];
  if (!currentOrder) return;

  const isDrinkMatch = currentOrder.drink.id === drinkId;
  const isNoIceMatch = currentOrder.noIce === game.optNoIce;
  const isMegaMatch = currentOrder.mega === game.optMega;

  if (isDrinkMatch && isNoIceMatch && isMegaMatch) {
    game.combo++;
    game.served++;
    if (currentOrder.drink.category === 'nonalc') game.nonalcServed++;
    if (game.combo > game.maxCombo) game.maxCombo = game.combo;

    if (game.combo % 10 === 0) {
      game.feverLeft = FEVER_DURATION;
      game.score += 500;
      document.getElementById('app-root').classList.add('fever-active');
      sound.playFever();
      spawnConfetti();
      showBanner('🍻 乾杯ラッシュ！', `${game.combo}コンボ達成・+500pt＆倍率+1.0！`, 'from-amber-500 to-orange-600');
    } else if (currentOrder.isFeint) {
      sound.playFeintBonus();
    } else {
      sound.playServe(game.combo);
    }

    const base = currentOrder.isFeint ? 250 : (currentOrder.noIce || currentOrder.mega) ? 150 : 100;
    let gained = Math.round(base * getCurrentMultiplier());
    if (game.lastOrderTriggered) gained *= 2;
    game.score += gained;

    const firstCard = document.querySelector('#order-lane > div:first-child');
    if (firstCard) {
      const rect = firstCard.getBoundingClientRect();
      const label = currentOrder.isFeint ? `ナイス判断! +${gained}` : `+${gained}`;
      spawnFloatingScore(label, rect.left + rect.width / 2, rect.top + 30, currentOrder.isFeint);
      firstCard.classList.add('fly-out-right');
    } else if (eventPos) {
      spawnFloatingScore(`+${gained}`, eventPos.x, eventPos.y, currentOrder.isFeint);
    }

    game.optNoIce = false;
    game.optMega = false;
    updateOptionButtonsUI();

    game.orders.shift();
    game.orders.push(createOrder());
    renderOrderLane();
    updateHUD();
  } else {
    const servedDrink = DRINKS.find(d => d.id === drinkId);
    const isAlcoholToNonalc = currentOrder.drink.category === 'nonalc' && servedDrink?.category === 'alcohol';

    game.combo = 0;
    game.miss++;
    game.stunUntil = now + (isAlcoholToNonalc ? 500 : STUN_DURATION);

    const penalty = isAlcoholToNonalc ? 300 : 100;
    game.score = Math.max(0, game.score - penalty);

    let tsukkomi = '頼んでないよ！';
    if (isAlcoholToNonalc) {
      sound.playAlcoholAlert();
      const alerts = ['ちょっと！車なんだけど！！', '休肝日なのにお酒入ってる！！', '0.00%って頼んだのに！！'];
      tsukkomi = alerts[Math.floor(Math.random() * alerts.length)];
    } else {
      sound.playMiss();
      if (isDrinkMatch) {
        if (!isNoIceMatch) tsukkomi = currentOrder.noIce ? '氷入ってるよ！' : '氷入れてよ！';
        else if (!isMegaMatch) tsukkomi = currentOrder.mega ? 'メガで頼んだよ！' : 'デカすぎるよ！';
      } else if (currentOrder.isFeint) {
        tsukkomi = '最後まで聞いてよ！';
      }
    }

    showTsukkomi(`${tsukkomi} (-${penalty})`, isAlcoholToNonalc);
    triggerShake(isAlcoholToNonalc);

    game.optNoIce = false;
    game.optMega = false;
    updateOptionButtonsUI();
    updateHUD();
  }
}

function showScreen(name) {
  document.getElementById('screen-title').classList.toggle('hidden', name !== 'title');
  document.getElementById('screen-play').classList.toggle('hidden', name !== 'play');
  document.getElementById('screen-result').classList.toggle('hidden', name !== 'result');
}

function updateHUD() {
  document.getElementById('hud-score').textContent = game.score.toLocaleString();
  document.getElementById('hud-combo').textContent = game.combo;

  const multEl = document.getElementById('hud-mult');
  multEl.textContent = `x${getCurrentMultiplier().toFixed(1)}`;
  multEl.className = game.feverLeft > 0
    ? 'text-xs sm:text-sm font-black px-1.5 py-0.5 rounded bg-amber-400 text-stone-950'
    : 'text-xs sm:text-sm font-extrabold px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-300 border border-orange-500/40';

  document.getElementById('hud-served').textContent = `${game.served}杯`;
  document.getElementById('hud-served-mobile').textContent = `${game.served}`;

  const timeEl = document.getElementById('hud-time');
  timeEl.textContent = game.timeLeft.toFixed(1);
  timeEl.classList.toggle('text-rose-400', game.timeLeft <= 10);
  timeEl.classList.toggle('neon-red', game.timeLeft <= 10);

  document.getElementById('time-bar').style.width = `${Math.max(0, (game.timeLeft / GAME_DURATION) * 100)}%`;

  const badges = [];
  if (game.feverLeft > 0) {
    badges.push(`<span class="px-2 py-0.5 rounded-full bg-amber-500 text-stone-950 font-black animate-pulse">🍻 乾杯ラッシュ ${game.feverLeft.toFixed(1)}s</span>`);
  }
  if (game.lastOrderTriggered) {
    badges.push('<span class="px-2 py-0.5 rounded-full bg-red-600 text-white font-black animate-pulse">🔥 LAST ORDER x2</span>');
  }
  document.getElementById('status-badges').innerHTML = badges.join('');
}

function updateOptionButtonsUI() {
  const btnNoIce = document.getElementById('toggle-no-ice');
  const stNoIce = document.getElementById('state-no-ice');
  const btnMega = document.getElementById('toggle-mega');
  const stMega = document.getElementById('state-mega');

  if (game.optNoIce) {
    btnNoIce.className = 'py-2 sm:py-2.5 px-3 rounded-xl border-2 border-sky-300 bg-sky-500 text-stone-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-[0_0_14px_rgba(56,189,248,0.65)]';
    stNoIce.className = 'text-xs px-2 py-0.5 rounded-full bg-stone-950 text-sky-300 font-black';
    stNoIce.textContent = 'ON';
  } else {
    btnNoIce.className = 'py-2 sm:py-2.5 px-3 rounded-xl border-2 border-sky-700/60 bg-[#172536] hover:bg-[#1e324a] text-sky-200 font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer';
    stNoIce.className = 'text-xs px-2 py-0.5 rounded-full bg-black/40 text-sky-300/70';
    stNoIce.textContent = 'OFF';
  }

  if (game.optMega) {
    btnMega.className = 'py-2 sm:py-2.5 px-3 rounded-xl border-2 border-amber-300 bg-amber-400 text-stone-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-[0_0_14px_rgba(251,191,36,0.65)]';
    stMega.className = 'text-xs px-2 py-0.5 rounded-full bg-stone-950 text-amber-300 font-black';
    stMega.textContent = 'ON';
  } else {
    btnMega.className = 'py-2 sm:py-2.5 px-3 rounded-xl border-2 border-amber-600/60 bg-[#33230c] hover:bg-[#463011] text-amber-200 font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer';
    stMega.className = 'text-xs px-2 py-0.5 rounded-full bg-black/40 text-amber-300/70';
    stMega.textContent = 'OFF';
  }
}

function renderOrderLane() {
  const lane = document.getElementById('order-lane');
  lane.innerHTML = game.orders.map((order, idx) => {
    const badges = [];
    if (order.noIce) badges.push('<span class="px-2 py-0.5 rounded-md bg-sky-600 text-white text-[11px] sm:text-xs font-black">🧊 氷抜き</span>');
    if (order.mega) badges.push('<span class="px-2 py-0.5 rounded-md bg-amber-500 text-stone-950 text-[11px] sm:text-xs font-black">💪 メガ</span>');
    if (order.isFeint) badges.push('<span class="px-2 py-0.5 rounded-md bg-rose-600 text-white text-[11px] sm:text-xs font-black">⚡ フェイント</span>');

    if (idx === 0) {
      return `
        <div class="col-span-12 sm:col-span-6 slip-card rounded-xl p-3 sm:p-4 shadow-xl border-2 border-amber-400 flex flex-col justify-between">
          <div class="flex items-center justify-between gap-2 mb-1.5">
            <span class="text-[11px] font-black text-red-700 bg-red-100 px-2 py-0.5 rounded">伝票 #${order.uid}</span>
            <div class="flex items-center gap-1 flex-wrap justify-end">${badges.join('')}</div>
          </div>
          <div class="flex items-center gap-3 my-1">
            <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-stone-900 flex items-center justify-center shrink-0 border-2 border-amber-500/70">
              ${order.isFeint ? '<span class="text-3xl sm:text-4xl font-black text-rose-400">？</span>' : order.drink.svg}
            </div>
            <div class="min-w-0 flex-1">
              ${order.isFeint
                ? '<div class="text-xs font-black text-rose-600 mb-0.5">セリフをよく読んで！</div>'
                : `<div class="text-xl sm:text-2xl font-black text-stone-900 leading-tight">${order.drink.name}</div>`}
              <p class="text-xs sm:text-sm font-bold text-stone-700 mt-1 leading-snug">「${order.phrase}」</p>
            </div>
          </div>
        </div>
      `;
    }

    const opacityClass = idx === 1 ? 'opacity-90' : idx === 2 ? 'opacity-70' : 'opacity-50';
    return `
      <div class="col-span-4 sm:col-span-2 slip-card rounded-xl p-2 shadow border border-stone-400/60 flex flex-col items-center justify-between text-center ${opacityClass}">
        <div class="text-[10px] font-bold text-stone-500">#${order.uid}</div>
        <div class="w-10 h-10 rounded-lg bg-stone-900/90 flex items-center justify-center my-1">
          ${order.isFeint ? '<span class="text-xl font-black text-rose-400">？</span>' : `<div class="scale-75">${order.drink.svg}</div>`}
        </div>
        <div class="text-[11px] font-black text-stone-800 truncate w-full">${order.isFeint ? 'フェイント' : order.drink.short}</div>
        <div class="flex items-center justify-center gap-0.5 mt-1 flex-wrap min-h-[16px]">
          ${order.noIce ? '<span class="w-2.5 h-2.5 rounded-full bg-sky-500" title="氷抜き"></span>' : ''}
          ${order.mega ? '<span class="w-2.5 h-2.5 rounded-full bg-amber-500" title="メガ"></span>' : ''}
        </div>
      </div>
    `;
  }).join('');
}

function spawnFloatingScore(text, x, y, isSpecial = false) {
  const el = document.createElement('div');
  el.className = `float-score ${isSpecial ? 'text-xl sm:text-2xl text-emerald-300' : 'text-2xl sm:text-3xl text-amber-300'} neon-gold whitespace-nowrap`;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.textContent = text;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 780);
}

function spawnConfetti() {
  const colors = ['#fbbf24', '#f97316', '#34d399', '#38bdf8', '#f43f5e', '#fef08a'];
  for (let i = 0; i < 24; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.left = `${Math.random() * 100}vw`;
    el.style.backgroundColor = colors[i % colors.length];
    el.style.animationDelay = `${Math.random() * 0.25}s`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1650);
  }
}

function showBanner(title, subtitle, gradientClasses) {
  const el = document.createElement('div');
  el.className = `banner-pop fixed left-1/2 top-1/2 z-50 pointer-events-none px-6 py-3.5 rounded-2xl bg-gradient-to-r ${gradientClasses} border-2 border-white/80 shadow-2xl text-center`;
  el.innerHTML = `
    <div class="text-2xl sm:text-4xl font-black text-white drop-shadow whitespace-nowrap">${title}</div>
    <div class="text-xs sm:text-sm font-bold text-white/95 mt-0.5 whitespace-nowrap">${subtitle}</div>
  `;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1450);
}

function showTsukkomi(text, isStrong = false) {
  const layer = document.getElementById('tsukkomi-layer');
  const el = document.createElement('div');
  el.className = `tsukkomi-pop absolute left-1/2 top-1/2 px-5 py-2.5 rounded-2xl ${isStrong ? 'bg-red-700 border-yellow-300 text-yellow-200' : 'bg-rose-600 border-white text-white'} font-black text-base sm:text-2xl shadow-2xl border-2 whitespace-nowrap`;
  el.textContent = isStrong ? `🚨 ${text}` : `💢 ${text}`;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 900);
}

function triggerShake(isStrong = false) {
  const root = document.getElementById('app-root');
  root.classList.remove('shake', 'shake-strong');
  void root.offsetWidth;
  root.classList.add(isStrong ? 'shake-strong' : 'shake');
}

function initDrinkButtons() {
  const renderBtn = (d) => {
    const isNonAlc = d.category === 'nonalc';
    const bgCls = isNonAlc
      ? 'from-[#102e28] to-[#0a1f1b] hover:from-[#164037] hover:to-[#0f2c26]'
      : 'from-[#342116] to-[#23150d] hover:from-[#422a1c] hover:to-[#2c1a10]';
    const badge = isNonAlc
      ? '<span class="absolute top-1 right-1 text-[8px] sm:text-[9px] font-black px-1 py-0.5 leading-none rounded bg-emerald-500/90 text-stone-950">0.00%</span>'
      : '';
    return `
      <button data-drink-id="${d.id}" class="drink-btn relative flex flex-col items-center justify-center py-2 sm:py-2.5 px-1 rounded-xl bg-gradient-to-b ${bgCls} border-2 ${d.border}/65 shadow-[0_3px_0_#120a06] cursor-pointer">
        <span class="hidden sm:inline-block absolute top-1 left-1.5 text-[10px] font-mono font-black px-1.5 py-0.5 rounded bg-black/50 ${isNonAlc ? 'text-emerald-300' : 'text-amber-300'}">${d.key}</span>
        ${badge}
        ${d.svg}
        <span class="mt-0.5 text-[10px] sm:text-xs font-black ${d.text} leading-tight text-center truncate w-full">${d.short}</span>
      </button>
    `;
  };

  document.getElementById('drink-buttons-alcohol').innerHTML = DRINKS.filter(d => d.category === 'alcohol').map(renderBtn).join('');
  document.getElementById('drink-buttons-nonalc').innerHTML = DRINKS.filter(d => d.category === 'nonalc').map(renderBtn).join('');

  document.querySelectorAll('button[data-drink-id]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      handleServe(btn.getAttribute('data-drink-id'), { x: e.clientX, y: e.clientY });
    });
  });
}

function toggleSound() {
  sound.muted = !sound.muted;
  document.getElementById('btn-sound-title').textContent = sound.muted ? '🔇 サウンド: OFF' : '🔊 サウンド: ON';
  document.getElementById('btn-sound-play').textContent = sound.muted ? '🔇' : '🔊';
}

// イベントリスナー登録
document.getElementById('btn-start').addEventListener('click', startGame);
document.getElementById('btn-play-again').addEventListener('click', startGame);
document.getElementById('btn-retry-play').addEventListener('click', startGame);
document.getElementById('btn-back-title').addEventListener('click', () => showScreen('title'));
document.getElementById('btn-sound-title').addEventListener('click', toggleSound);
document.getElementById('btn-sound-play').addEventListener('click', toggleSound);

document.getElementById('toggle-no-ice').addEventListener('click', () => {
  if (!game.running) return;
  game.optNoIce = !game.optNoIce;
  sound.playToggle(game.optNoIce);
  updateOptionButtonsUI();
});

document.getElementById('toggle-mega').addEventListener('click', () => {
  if (!game.running) return;
  game.optMega = !game.optMega;
  sound.playToggle(game.optMega);
  updateOptionButtonsUI();
});

document.getElementById('btn-submit-score').addEventListener('click', () => {
  ranking.submitScore({
    nickname: document.getElementById('input-nickname').value,
    score: game.score,
    maxCombo: game.maxCombo,
    served: game.served
  });
});

document.getElementById('btn-open-ranking-title').addEventListener('click', () => {
  document.getElementById('modal-ranking').classList.remove('hidden');
  ranking.render();
});
document.getElementById('btn-open-ranking-result').addEventListener('click', () => {
  document.getElementById('modal-ranking').classList.remove('hidden');
  ranking.render();
});
document.getElementById('btn-close-ranking').addEventListener('click', () => {
  document.getElementById('modal-ranking').classList.add('hidden');
});
document.getElementById('btn-refresh-ranking').addEventListener('click', () => ranking.render());

document.getElementById('tab-alltime').addEventListener('click', () => {
  document.getElementById('tab-alltime').className = 'py-2 rounded-xl font-black text-sm bg-amber-500 text-stone-950 cursor-pointer transition';
  document.getElementById('tab-today').className = 'py-2 rounded-xl font-bold text-sm bg-black/30 text-amber-200/80 hover:bg-black/50 cursor-pointer transition';
  ranking.setTab('alltime');
});
document.getElementById('tab-today').addEventListener('click', () => {
  document.getElementById('tab-today').className = 'py-2 rounded-xl font-black text-sm bg-amber-500 text-stone-950 cursor-pointer transition';
  document.getElementById('tab-alltime').className = 'py-2 rounded-xl font-bold text-sm bg-black/30 text-amber-200/80 hover:bg-black/50 cursor-pointer transition';
  ranking.setTab('today');
});

window.addEventListener('keydown', (e) => {
  if (!game.running || e.target.tagName === 'INPUT') return;
  const key = e.key.toLowerCase();
  if (key === 'q') {
    game.optNoIce = !game.optNoIce;
    sound.playToggle(game.optNoIce);
    updateOptionButtonsUI();
  } else if (key === 'w') {
    game.optMega = !game.optMega;
    sound.playToggle(game.optMega);
    updateOptionButtonsUI();
  } else if (['1', '2', '3', '4', '5', '6', '7', '8'].includes(key)) {
    const drink = DRINKS[Number(key) - 1];
    if (drink) {
      const btn = document.querySelector(`button[data-drink-id="${drink.id}"]`);
      if (btn) {
        btn.classList.add('pressed');
        setTimeout(() => btn.classList.remove('pressed'), 100);
      }
      handleServe(drink.id);
    }
  }
});

// 初期化
function initApp() {
  initDrinkButtons();
  ranking.init();
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
