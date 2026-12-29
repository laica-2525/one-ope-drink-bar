/**
 * ランキング管理モジュール
 * - FIREBASE_CONFIG が設定されている場合：Firestore でリアルタイムオンラインランキング
 * - 未設定（null）の場合：localStorage を使ったローカルランキングに自動フォールバック
 */
import { APP_ID, FIREBASE_CONFIG } from './firebase-config.js';
import { getTitleByScore } from './drinks.js';

const LOCAL_STORAGE_KEY = 'one_ope_drink_bar_local_scores_v1';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export class RankingManager {
  constructor() {
    this.mode = 'local'; // 'firebase' | 'local'
    this.db = null;
    this.currentUser = null;
    this.firestoreApi = null;
    this.allScores = [];
    this.activeTab = 'alltime';
    this.lastSubmittedDocId = null;
    this.savedNickname = '';
  }

  async init() {
    const badge = document.getElementById('online-status-badge');
    const modalTitle = document.getElementById('ranking-modal-title');

    if (!FIREBASE_CONFIG) {
      this.mode = 'local';
      this.loadLocalScores();
      if (badge) {
        badge.textContent = '💾 ローカルランキング動作中';
        badge.classList.add('text-amber-300', 'border-amber-600/60');
      }
      if (modalTitle) modalTitle.textContent = 'ローカルランキング';
      this.render();
      return;
    }

    try {
      const [{ initializeApp }, { getAuth, signInAnonymously }, firestore] = await Promise.all([
        import('https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js'),
        import('https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js'),
        import('https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js')
      ]);

      const app = initializeApp(FIREBASE_CONFIG);
      const auth = getAuth(app);
      const cred = await signInAnonymously(auth);

      this.mode = 'firebase';
      this.db = firestore.getFirestore(app);
      this.currentUser = cred.user;
      this.firestoreApi = firestore;

      if (badge) {
        badge.textContent = '🌐 オンライン接続済';
        badge.classList.add('text-emerald-300', 'border-emerald-700/60');
      }
      if (modalTitle) modalTitle.textContent = 'オンラインランキング';

      this.subscribeFirebase();
    } catch (err) {
      console.error('Firebase init failed, falling back to local:', err);
      this.mode = 'local';
      this.loadLocalScores();
      if (badge) {
        badge.textContent = '💾 ローカルモード（接続エラー）';
        badge.classList.add('text-rose-300');
      }
      this.render();
    }
  }

  loadLocalScores() {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      this.allScores = raw ? JSON.parse(raw) : [];
    } catch {
      this.allScores = [];
    }
  }

  saveLocalScores() {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(this.allScores));
    } catch (err) {
      console.error('localStorage save error:', err);
    }
  }

  subscribeFirebase() {
    const { collection, onSnapshot } = this.firestoreApi;
    const colRef = collection(this.db, 'artifacts', APP_ID, 'public', 'data', 'izakaya_drink_scores');
    onSnapshot(colRef, (snapshot) => {
      const list = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        list.push({
          id: docSnap.id,
          name: d.name || '名無しのバイト',
          score: Number(d.score) || 0,
          maxCombo: Number(d.maxCombo) || 0,
          served: Number(d.served) || 0,
          title: d.title || getTitleByScore(Number(d.score) || 0),
          createdAt: Number(d.createdAt) || 0
        });
      });
      this.allScores = list;
      this.render();
    });
  }

  async submitScore({ nickname, score, maxCombo, served }) {
    const msgEl = document.getElementById('register-msg');
    const btn = document.getElementById('btn-submit-score');
    const cleanName = (nickname || '').trim() || '名無しのバイト';
    this.savedNickname = cleanName;

    btn.disabled = true;
    msgEl.textContent = '登録中...';
    msgEl.className = 'text-xs min-h-[16px] text-amber-300';

    const payload = {
      name: cleanName,
      score,
      maxCombo,
      served,
      title: getTitleByScore(score),
      createdAt: Date.now()
    };

    if (this.mode === 'local') {
      const id = 'local_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
      this.allScores.push({ id, ...payload });
      this.saveLocalScores();
      this.lastSubmittedDocId = id;
      this.render();
      msgEl.textContent = '✅ ローカルランキングに登録しました！';
      msgEl.className = 'text-xs min-h-[16px] text-emerald-400 font-bold';
      return;
    }

    try {
      const { collection, addDoc } = this.firestoreApi;
      const colRef = collection(this.db, 'artifacts', APP_ID, 'public', 'data', 'izakaya_drink_scores');
      const docRef = await addDoc(colRef, { ...payload, uid: this.currentUser.uid });
      this.lastSubmittedDocId = docRef.id;
      msgEl.textContent = '✅ オンラインランキングに登録しました！';
      msgEl.className = 'text-xs min-h-[16px] text-emerald-400 font-bold';
    } catch (err) {
      console.error('Submit error:', err);
      btn.disabled = false;
      msgEl.textContent = '⚠️ 登録に失敗しました。もう一度お試しください。';
      msgEl.className = 'text-xs min-h-[16px] text-rose-400';
    }
  }

  setTab(tab) {
    this.activeTab = tab;
    this.render();
  }

  render() {
    const body = document.getElementById('ranking-body');
    const countInfo = document.getElementById('ranking-count-info');
    const myBanner = document.getElementById('my-rank-banner');
    const myRankText = document.getElementById('my-rank-text');
    const myRankScore = document.getElementById('my-rank-score');
    if (!body) return;

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayMs = todayStart.getTime();

    const filtered = this.activeTab === 'today'
      ? this.allScores.filter(s => s.createdAt >= todayMs)
      : [...this.allScores];

    filtered.sort((a, b) => b.score - a.score || a.createdAt - b.createdAt);
    countInfo.textContent = `${this.activeTab === 'today' ? '本日' : '歴代'} 全${filtered.length}件の記録`;

    if (this.lastSubmittedDocId) {
      const idx = filtered.findIndex(s => s.id === this.lastSubmittedDocId);
      if (idx !== -1) {
        myBanner.classList.remove('hidden');
        myRankText.textContent = `あなたの順位：${idx + 1}位 / ${filtered.length}人中`;
        myRankScore.textContent = `${filtered[idx].score.toLocaleString()} pts`;
      } else {
        myBanner.classList.add('hidden');
      }
    } else {
      myBanner.classList.add('hidden');
    }

    const top20 = filtered.slice(0, 20);
    if (top20.length === 0) {
      body.innerHTML = '<div class="text-center text-amber-200/60 py-10 text-sm">まだ記録がありません。<br>最初の1位を狙いましょう！</div>';
      return;
    }

    body.innerHTML = top20.map((row, index) => {
      const rank = index + 1;
      const isMe = row.id === this.lastSubmittedDocId;
      const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `${rank}`;
      const rowBg = isMe
        ? 'bg-amber-500/25 border-amber-400'
        : rank <= 3
          ? 'bg-[#332014] border-amber-700/60'
          : 'bg-black/25 border-amber-900/40';

      return `
        <div class="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border ${rowBg}">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-8 text-center font-black text-base ${rank <= 3 ? 'text-xl' : 'text-amber-200/70'}">${medal}</div>
            <div class="min-w-0">
              <div class="font-bold text-sm text-white truncate flex items-center gap-1.5">
                <span>${escapeHtml(row.name)}</span>
                ${isMe ? '<span class="text-[10px] px-1.5 py-0.5 rounded bg-amber-400 text-stone-950 font-black">YOU</span>' : ''}
              </div>
              <div class="text-[11px] text-amber-300/75 truncate">
                ${escapeHtml(row.title)} ・ ${row.served}杯 ・ 最大${row.maxCombo}連
              </div>
            </div>
          </div>
          <div class="text-right shrink-0">
            <div class="font-black text-base sm:text-lg text-amber-300 tabular-nums">${row.score.toLocaleString()}</div>
            <div class="text-[10px] text-amber-200/50">pts</div>
          </div>
        </div>
      `;
    }).join('');
  }
}
