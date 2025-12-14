// LITUS - Firebase Auth (Email/Password) + minimum UI changes
// Not: Firebase config'i firebase-config.js içine yazacaksın (aşağıdaki README'de var)

import { firebaseApp, auth, db } from './firebase-config.js';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
  updateProfile
} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js';

import {
  doc,
  setDoc,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js';

// ---------------------- UI Helpers ----------------------
function showSection(id){
  document.querySelectorAll('.section').forEach(s=>s.classList.remove('active'));
  const el = document.getElementById(id);
  if(el) el.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function setAuthMode(mode){
  const isLogin = mode === 'login';

  document.getElementById('tabLogin').classList.toggle('active', isLogin);
  document.getElementById('tabRegister').classList.toggle('active', !isLogin);

  document.getElementById('loginForm').classList.toggle('hidden', !isLogin);
  document.getElementById('registerForm').classList.toggle('hidden', isLogin);

  document.getElementById('authTitle').textContent = isLogin ? 'Giriş Yap' : 'Kayıt Ol';
  document.getElementById('authSubtitle').textContent =
    isLogin ? 'E-posta ve şifren ile giriş yap.' : 'Hesabını oluştur ve giriş yap.';

  clearMsg();
}

function setMsg(text, type){
  const box = document.getElementById('authMsg');
  box.textContent = text || '';
  box.classList.remove('ok', 'err');
  if(type) box.classList.add(type);
}
function clearMsg(){ setMsg('', null); }

function setBusy(btn, busy){
  if(!btn) return;
  btn.disabled = !!busy;
  btn.textContent = busy ? 'LÜTFEN BEKLEYİN...' : btn.dataset.label;
}

// ---------------------- Nav bindings ----------------------
document.querySelectorAll('[data-nav]').forEach(el=>{
  el.addEventListener('click', () => {
    const target = el.getAttribute('data-nav');
    const mode = el.getAttribute('data-auth-mode');
    if(target === 'auth'){
      showSection('auth');
      setAuthMode(mode === 'register' ? 'register' : 'login');
    }else{
      showSection(target);
    }
  });
});

document.querySelectorAll('.cat, .cat-link').forEach(el=>{
  el.addEventListener('click', () => {
    const cat = el.getAttribute('data-cat') || el.textContent?.trim();
    // Şimdilik ürün sayfası yok; sadece min. davranış: mesaj göster
    showSection('home');
    setMsg(`Kategori seçildi: ${cat} (ürün sayfası daha sonra bağlanabilir).`, 'ok');
    // Kullanıcı aşağıdaysa mesajı görebilsin diye auth yerine featured alanına kaydırmak istemedik.
  });
});

// Tabs
document.getElementById('tabLogin').addEventListener('click', () => setAuthMode('login'));
document.getElementById('tabRegister').addEventListener('click', () => setAuthMode('register'));

// ---------------------- Auth Actions ----------------------
const btnLogin = document.getElementById('btnLogin');
btnLogin.dataset.label = btnLogin.textContent;

const btnRegister = document.getElementById('btnRegister');
btnRegister.dataset.label = btnRegister.textContent;

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  clearMsg();

  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;

  try{
    setBusy(btnLogin, true);
    await signInWithEmailAndPassword(auth, email, password);
    setMsg('Giriş başarılı.', 'ok');
  }catch(err){
    setMsg(humanizeAuthError(err), 'err');
  }finally{
    setBusy(btnLogin, false);
  }
});

document.getElementById('registerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  clearMsg();

  const username = document.getElementById('regUsername').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const p1 = document.getElementById('regPassword').value;
  const p2 = document.getElementById('regPassword2').value;

  if(p1 !== p2){
    setMsg('Şifreler eşleşmiyor.', 'err');
    return;
  }
  if(p1.length < 6){
    setMsg('Şifre en az 6 karakter olmalı.', 'err');
    return;
  }

  try{
    setBusy(btnRegister, true);
    const cred = await createUserWithEmailAndPassword(auth, email, p1);

    // Display name (opsiyonel)
    if(username){
      await updateProfile(cred.user, { displayName: username });
    }

    // Firestore'da kullanıcı profili (min veri)
    await setDoc(doc(db, 'users', cred.user.uid), {
      uid: cred.user.uid,
      email: cred.user.email,
      displayName: username || null,
      createdAt: serverTimestamp()
    }, { merge: true });

    setMsg('Kayıt başarılı. Giriş yapıldı.', 'ok');
  }catch(err){
    setMsg(humanizeAuthError(err), 'err');
  }finally{
    setBusy(btnRegister, false);
  }
});

document.getElementById('btnReset').addEventListener('click', async () => {
  clearMsg();
  const email = document.getElementById('loginEmail').value.trim();
  if(!email){
    setMsg('Şifre sıfırlamak için e-posta adresini yaz.', 'err');
    return;
  }
  try{
    await sendPasswordResetEmail(auth, email);
    setMsg('Şifre sıfırlama e-postası gönderildi.', 'ok');
  }catch(err){
    setMsg(humanizeAuthError(err), 'err');
  }
});

document.getElementById('btnLogout').addEventListener('click', async () => {
  try{
    await signOut(auth);
    setMsg('Çıkış yapıldı.', 'ok');
  }catch(err){
    setMsg('Çıkış sırasında hata oluştu.', 'err');
  }
});

// ---------------------- Auth State UI ----------------------
onAuthStateChanged(auth, (user) => {
  const userBox = document.getElementById('userBox');
  const userEmail = document.getElementById('userEmail');

  const navLogin = document.getElementById('navLogin');
  const navRegister = document.getElementById('navRegister');

  if(user){
    userBox.classList.remove('hidden');
    userEmail.textContent = user.email || '';

    // Navbar'ı minimum değişiklikle güncelle
    navLogin.textContent = 'Hesabım';
    navLogin.setAttribute('data-nav', 'auth');
    navLogin.setAttribute('data-auth-mode', 'login');

    navRegister.textContent = 'Çıkış';
    navRegister.classList.add('btn');
    navRegister.onclick = async () => { await signOut(auth); };

  }else{
    userBox.classList.add('hidden');
    userEmail.textContent = '';

    navLogin.textContent = 'Giriş Yap';
    navLogin.setAttribute('data-nav', 'auth');
    navLogin.setAttribute('data-auth-mode', 'login');
    navLogin.onclick = null;

    navRegister.textContent = 'Kayıt Ol';
    navRegister.setAttribute('data-nav', 'auth');
    navRegister.setAttribute('data-auth-mode', 'register');
    navRegister.onclick = null;
  }
});

// ---------------------- Error messages ----------------------
function humanizeAuthError(err){
  const code = err?.code || '';
  switch(code){
    case 'auth/invalid-email': return 'E-posta formatı hatalı.';
    case 'auth/user-not-found': return 'Bu e-posta ile kayıtlı kullanıcı bulunamadı.';
    case 'auth/wrong-password': return 'Şifre hatalı.';
    case 'auth/invalid-credential': return 'E-posta/şifre hatalı.';
    case 'auth/email-already-in-use': return 'Bu e-posta zaten kayıtlı.';
    case 'auth/weak-password': return 'Şifre çok zayıf (en az 6 karakter).';
    case 'auth/network-request-failed': return 'Ağ hatası. İnterneti kontrol et.';
    case 'auth/too-many-requests': return 'Çok fazla deneme yapıldı. Bir süre sonra tekrar dene.';
    default:
      return 'İşlem sırasında hata oluştu: ' + (err?.message || 'Bilinmeyen hata');
  }
}
