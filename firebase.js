// firebase.js (CDN - navegador)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, setPersistence, browserLocalPersistence } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyBnSZZhm212h7dnF0hErsxX0XhwVCKdlpQ",
  authDomain: "site-gui-99e68.firebaseapp.com",
  projectId: "site-gui-99e68",
  storageBucket: "site-gui-99e68.appspot.com",
  messagingSenderId: "31909562910",
  appId: "1:31909562910:web:44d708334f3223e623bc0f"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
// Force local persistence so anonymous UID survives page reloads
setPersistence(auth, browserLocalPersistence).catch(err => {
  console.warn('Não foi possível definir persistência local do Firebase Auth:', err);
});
export const db = getFirestore(app);
export const storage = getStorage(app);

// Helper para upload de imagem
export async function uploadImage(file, path) {
    console.log('Iniciando upload de imagem...', { file: file.name, size: file.size, path });
    try {
        const storageReference = storageRef(storage, path);
        console.log('Referência criada, fazendo uploadBytes...');
        const snapshot = await uploadBytes(storageReference, file);
        console.log('Upload concluído, obtendo URL...');
        const downloadURL = await getDownloadURL(snapshot.ref);
        console.log('URL obtida:', downloadURL);
        return downloadURL;
    } catch (error) {
        console.error("Erro detalhado no upload:", error);
        if (error.code === 'storage/unauthorized') {
            console.error("Permissão negada. Verifique as regras do Firebase Storage.");
        }
        throw error;
    }
}
