import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js';

const firebaseConfig = {
  apiKey: "AIzaSyDnTIoGhn-8ul4ZRFCTrX4skKxttoUAx4w",
  authDomain: "litus-2aa3c.firebaseapp.com",
  projectId: "litus-2aa3c",
  storageBucket: "litus-2aa3c.firebasestorage.app",
  messagingSenderId: "748174872096",
  appId: "1:748174872096:web:8aa1edd25c1003e62f3645"
};

export const firebaseApp = initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);
