import { auth, db, uploadImage } from "./firebase.js";
import { doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { onAuthStateChanged, signInAnonymously } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

let currentUser = null;
let _readyResolve;
const _readyPromise = new Promise(res => { _readyResolve = res; });

// Use a single shared document for site data so edits affect the central DB
const SITE_DOC_ID = 'site';

// 🔐 Sessão - mantemos autenticação (anônima se necessário)
onAuthStateChanged(auth, user => {
  if (user) {
    currentUser = user;
    console.log('Logado:', user.uid);
    if (_readyResolve) _readyResolve();
  } else {
    console.log('Nenhum usuário autenticado. Tentando login anônimo...');
    signInAnonymously(auth)
      .then(() => { console.log('Login anônimo iniciado com sucesso.'); })
      .catch(error => { console.error('Erro ao tentar login anônimo:', error); });
  }
});

// Retorna os dados do documento `site_data/<uid>`. Cria valores padrão quando inexistente.
async function getSiteData() {
  await _readyPromise;
  try {
    const ref = doc(db, 'site_data', SITE_DOC_ID);
    const snap = await getDoc(ref);
    if (snap.exists()) return snap.data();
    const defaultData = { users: [], tickets: [], config: {}, shop: {} };
    await setDoc(ref, defaultData, { merge: true });
    return defaultData;
  } catch (err) {
    console.error('getSiteData failed:', err);
    throw err;
  }
}

// Sobrescreve os dados do documento do usuário
async function setSiteData(data) {
  await _readyPromise;
  try {
    console.log('setSiteData: start for site doc=', SITE_DOC_ID, ' by uid=', currentUser && currentUser.uid);
    const ref = doc(db, 'site_data', SITE_DOC_ID);
    // use merge to avoid accidentally removing other fields
    await setDoc(ref, data, { merge: true });
    console.log('setSiteData: success');
  } catch (err) {
    console.error('setSiteData failed:', err);
    throw err;
  }
}

// Exponhamos uma API simples global para o script não-modular da página
window.firebaseSite = {
  getSiteData,
  setSiteData,
  uploadImage, // Exposing the helper
  getUid: () => (currentUser ? currentUser.uid : null)
};

export { getSiteData, setSiteData, uploadImage };