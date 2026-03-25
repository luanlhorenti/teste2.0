/**
 * Configuração Firebase
 * Substitua as credenciais pelas suas do Firebase Console
 * https://console.firebase.google.com
 */

const firebaseConfig = {
  apiKey: "AIzaSyAZf8CHM6k9SK0SqIBkS7W3ukcesRppKaU",
  authDomain: "entregas-app-36e92.firebaseapp.com",
  projectId: "entregas-app-36e92",
  storageBucket: "entregas-app-36e92.firebasestorage.app",
  messagingSenderId: "1042368444484",
  appId: "1:1042368444484:web:dabe857aa505b401cda411"
};

// Inicializar Firebase
firebase.initializeApp(firebaseConfig);

// Referência aos serviços
const auth = firebase.auth();
const db = firebase.firestore();

/**
 * IMPORTANTE: 
 * 1. Crie um projeto no Firebase (https://firebase.google.com)
 * 2. Ative Authentication (Email/Password)
 * 3. Ative Firestore Database (Modo de teste)
 * 4. Copie as credenciais e coloque acima
 * 5. Adicione as regras Firestore abaixo:
 * 
 * rules_version = '2';
 * service cloud.firestore {
 *   match /databases/{database}/documents {
 *     match /usuarios/{userid}/clientes/{document=**} {
 *       allow read, write: if request.auth.uid == userid;
 *     }
 *   }
 * }
 */
