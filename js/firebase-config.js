/**
 * Firebase 接続設定
 * ---------------------------------------------------------
 * 1. null のままにすると、自動的にローカル保存（localStorage）の
 *    ランキングモードで動作するため、VS Codeですぐテストできます。
 * 2. オンライン共有ランキングを有効にする場合は、Firebase Console で
 *    取得した設定オブジェクトを FIREBASE_CONFIG に貼り付けてください。
 *    （Authentication の匿名認証 と Firestore を有効化してください）
 */
export const APP_ID = 'one-ope-drink-bar';


export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAwuRRQcSSkO1p9N-WypIK5RXtIf1cW78Y",
  authDomain: "one-ope-drink-bar.firebaseapp.com",
  projectId: "one-ope-drink-bar",
  storageBucket: "one-ope-drink-bar.firebasestorage.app",
  messagingSenderId: "471575664620",
  appId: "1:471575664620:web:5c2bea846eb6ca004152c9",
  measurementId: "G-CYTG82LKV2"
};