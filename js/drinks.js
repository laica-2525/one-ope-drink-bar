/**
 * ドリンク定義（アルコール4種＋ノンアル4種）と称号マスタ
 * ドリンクを追加・編集したい場合はこのファイルだけ変更すればOKです。
 */
export const DRINKS = [
  // --- アルコール4種 ---
  {
    id: 'beer',
    key: '1',
    category: 'alcohol',
    canNoIce: false,
    canMega: true,
    name: '生ビール',
    short: '生ビール',
    border: 'border-amber-400',
    text: 'text-amber-300',
    phrases: ['とりあえず生！', 'キンキンの生ビール！', '生ひとつお願い！', 'お疲れの生ビール！'],
    svg: `<svg viewBox="0 0 64 64" class="w-9 h-9 sm:w-11 sm:h-11 drop-shadow">
      <rect x="14" y="20" width="28" height="36" rx="4" fill="#f59e0b" stroke="#fef3c7" stroke-width="2.5"/>
      <path d="M42 26 h7 a5 5 0 0 1 5 5 v10 a5 5 0 0 1 -5 5 h-7" fill="none" stroke="#fef3c7" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M13 22 c0 -7 6 -10 11 -8 c3 -4 10 -4 13 0 c5 -1 8 3 7 8 z" fill="#ffffff"/>
      <circle cx="22" cy="34" r="2" fill="#fde68a" opacity="0.85"/>
      <circle cx="31" cy="42" r="2.2" fill="#fde68a" opacity="0.85"/>
      <circle cx="26" cy="48" r="1.6" fill="#fde68a" opacity="0.85"/>
    </svg>`
  },
  {
    id: 'highball',
    key: '2',
    category: 'alcohol',
    canNoIce: true,
    canMega: true,
    name: 'ハイボール',
    short: 'ハイボール',
    border: 'border-yellow-300',
    text: 'text-yellow-200',
    phrases: ['シュワッとハイボール！', '角ハイボールちょうだい！', '炭酸強めハイボール！', 'ハイボールおかわり！'],
    svg: `<svg viewBox="0 0 64 64" class="w-9 h-9 sm:w-11 sm:h-11 drop-shadow">
      <polygon points="18,12 46,12 42,56 22,56" fill="#f59e0b" stroke="#fef9c3" stroke-width="2.5" stroke-linejoin="round"/>
      <polygon points="19,18 45,18 42,54 22,54" fill="#fbbf24"/>
      <rect x="24" y="20" width="9" height="9" rx="2" fill="#ffffff" opacity="0.7" transform="rotate(12 28 24)"/>
      <rect x="32" y="30" width="8" height="8" rx="2" fill="#ffffff" opacity="0.65" transform="rotate(-10 36 34)"/>
      <circle cx="38" cy="18" r="5.5" fill="#fde047" stroke="#fef9c3" stroke-width="1.5"/>
      <circle cx="27" cy="45" r="1.8" fill="#ffffff" opacity="0.9"/>
    </svg>`
  },
  {
    id: 'sake',
    key: '3',
    category: 'alcohol',
    canNoIce: false,
    canMega: false,
    name: '冷酒',
    short: '冷酒',
    border: 'border-sky-300',
    text: 'text-sky-200',
    phrases: ['辛口の冷酒ひとつ！', '升酒なみなみで！', 'キリッと冷酒お願い！', '日本酒、冷やで！'],
    svg: `<svg viewBox="0 0 64 64" class="w-9 h-9 sm:w-11 sm:h-11 drop-shadow">
      <rect x="14" y="30" width="36" height="24" rx="2" fill="#d97706" stroke="#fde68a" stroke-width="2.5"/>
      <rect x="22" y="16" width="20" height="24" rx="2" fill="#e0f2fe" stroke="#ffffff" stroke-width="2"/>
      <path d="M22 20 q10 3 20 0 v18 h-20 z" fill="#7dd3fc" opacity="0.65"/>
      <line x1="14" y1="38" x2="50" y2="38" stroke="#92400e" stroke-width="1.5"/>
    </svg>`
  },
  {
    id: 'wine',
    key: '4',
    category: 'alcohol',
    canNoIce: false,
    canMega: false,
    name: '赤ワイン',
    short: '赤ワイン',
    border: 'border-rose-400',
    text: 'text-rose-300',
    phrases: ['赤ワインをグラスで！', 'フルボディの赤！', '赤ワインお願いしまーす', '優雅に赤ワイン！'],
    svg: `<svg viewBox="0 0 64 64" class="w-9 h-9 sm:w-11 sm:h-11 drop-shadow">
      <path d="M20 12 h24 v12 c0 9 -5 15 -12 15 s-12 -6 -12 -15 z" fill="#fecdd3" stroke="#fff1f2" stroke-width="2"/>
      <path d="M21 22 h22 v2 c0 8 -4.5 13 -11 13 s-11 -5 -11 -13 z" fill="#9f1239"/>
      <line x1="32" y1="39" x2="32" y2="54" stroke="#fff1f2" stroke-width="3"/>
      <line x1="22" y1="54" x2="42" y2="54" stroke="#fff1f2" stroke-width="3" stroke-linecap="round"/>
    </svg>`
  },
  // --- ノンアル・ソフドリ4種（0.00%） ---
  {
    id: 'nonalc_beer',
    key: '5',
    category: 'nonalc',
    canNoIce: false,
    canMega: true,
    name: 'ノンアルビール',
    short: 'ノンアル麦',
    border: 'border-teal-400',
    text: 'text-teal-200',
    phrases: ['車なんでノンアルビール！', '0.00%のビールお願い！', '休肝日のノンアルビール！', '気分だけ生！ノンアルビールで！'],
    svg: `<svg viewBox="0 0 64 64" class="w-9 h-9 sm:w-11 sm:h-11 drop-shadow">
      <polygon points="18,18 46,18 42,56 22,56" fill="#facc15" stroke="#99f6e4" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M17 20 c0 -6 6 -9 11 -7 c3 -3 9 -3 12 0 c4 -1 7 2 6 7 z" fill="#ffffff"/>
      <rect x="20" y="34" width="24" height="12" rx="4" fill="#0d9488" stroke="#ccfbf1" stroke-width="1.5"/>
      <text x="32" y="43" text-anchor="middle" font-size="8.5" font-weight="900" fill="#ffffff" font-family="Inter, sans-serif">0.00%</text>
    </svg>`
  },
  {
    id: 'nonalc_cassiore',
    key: '6',
    category: 'nonalc',
    canNoIce: true,
    canMega: true,
    name: 'ノンアルカシオレ',
    short: 'ノンアルカシ',
    border: 'border-emerald-400',
    text: 'text-emerald-200',
    phrases: ['ノンアルのカシオレちょうだい！', '甘いやつ！ノンアルカシオレ！', '0.00%カシオレお願い！', 'お酒抜きのカシオレで！'],
    svg: `<svg viewBox="0 0 64 64" class="w-9 h-9 sm:w-11 sm:h-11 drop-shadow">
      <defs>
        <linearGradient id="cassioreGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fb923c"/>
          <stop offset="55%" stop-color="#f43f5e"/>
          <stop offset="100%" stop-color="#881337"/>
        </linearGradient>
      </defs>
      <polygon points="18,14 46,14 42,55 22,55" fill="url(#cassioreGrad)" stroke="#a7f3d0" stroke-width="2.5" stroke-linejoin="round"/>
      <rect x="24" y="19" width="8" height="8" rx="1.5" fill="#ffffff" opacity="0.65" transform="rotate(10 28 23)"/>
      <rect x="20" y="35" width="24" height="12" rx="4" fill="#059669" stroke="#d1fae5" stroke-width="1.5"/>
      <text x="32" y="44" text-anchor="middle" font-size="8.5" font-weight="900" fill="#ffffff" font-family="Inter, sans-serif">0.00%</text>
    </svg>`
  },
  {
    id: 'oolong',
    key: '7',
    category: 'nonalc',
    canNoIce: true,
    canMega: true,
    name: '黒烏龍茶',
    short: '黒烏龍茶',
    border: 'border-emerald-400',
    text: 'text-emerald-200',
    phrases: ['脂っこいから黒烏龍茶！', 'チェイサーに黒烏龍茶！', 'さっぱり黒烏龍茶お願い！', '唐揚げのお供に黒烏龍茶！'],
    svg: `<svg viewBox="0 0 64 64" class="w-9 h-9 sm:w-11 sm:h-11 drop-shadow">
      <polygon points="18,14 46,14 42,55 22,55" fill="#3b1706" stroke="#a7f3d0" stroke-width="2.5" stroke-linejoin="round"/>
      <polygon points="20,21 44,21 41,53 23,53" fill="#5c280c"/>
      <rect x="23" y="23" width="8" height="8" rx="1.5" fill="#d1fae5" opacity="0.6" transform="rotate(-8 27 27)"/>
      <rect x="33" y="31" width="7" height="7" rx="1.5" fill="#d1fae5" opacity="0.55" transform="rotate(14 36 34)"/>
    </svg>`
  },
  {
    id: 'ginger_ale',
    key: '8',
    category: 'nonalc',
    canNoIce: true,
    canMega: true,
    name: 'ジンジャーエール',
    short: 'ジンジャー',
    border: 'border-lime-400',
    text: 'text-lime-200',
    phrases: ['辛口ジンジャーエール！', 'スカッとジンジャーエール！', 'ジンジャーエールひとつ！', '炭酸飲みたい！ジンジャーエール！'],
    svg: `<svg viewBox="0 0 64 64" class="w-9 h-9 sm:w-11 sm:h-11 drop-shadow">
      <polygon points="18,14 46,14 42,55 22,55" fill="#eab308" stroke="#d9f99d" stroke-width="2.5" stroke-linejoin="round"/>
      <line x1="38" y1="6" x2="31" y2="48" stroke="#22c55e" stroke-width="3.5" stroke-linecap="round"/>
      <rect x="23" y="22" width="8" height="8" rx="1.5" fill="#ffffff" opacity="0.65"/>
      <circle cx="34" cy="42" r="2" fill="#fef9c3" opacity="0.9"/>
      <circle cx="27" cy="48" r="1.7" fill="#fef9c3" opacity="0.9"/>
    </svg>`
  }
];

export const TITLES = [
  { min: 20000, name: '伝説のドリンク場マスター' },
  { min: 14000, name: '金曜夜のワンオペ番長' },
  { min: 9000,  name: 'ノンアルの守護神' },
  { min: 5000,  name: '爆速ドリンク職人' },
  { min: 2000,  name: 'ほろ酔いアルバイト' },
  { min: 0,     name: 'お冷や係見習い' }
];

export function getTitleByScore(score) {
  return TITLES.find(t => score >= t.min)?.name || 'お冷や係見習い';
}
