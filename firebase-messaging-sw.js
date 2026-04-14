// Importa os scripts do Firebase
importScripts("https://www.gstatic.com/firebasejs/9.6.10/firebase-app.js");
importScripts(
  "https://www.gstatic.com/firebasejs/9.6.10/firebase-messaging.js",
);

// Configuração do Firebase (substitua pelos dados do seu projeto)
firebase.initializeApp({
  apiKey: "SUA_API_KEY",
  authDomain: "SEU_PROJETO.firebaseapp.com",
  projectId: "SEU_PROJETO",
  storageBucket: "SEU_PROJETO.appspot.com",
  messagingSenderId: "SEU_SENDER_ID",
  appId: "SEU_APP_ID",
});

// Inicializa o serviço de mensagens
const messaging = firebase.messaging();

// Listener para mensagens recebidas em background
messaging.onBackgroundMessage((payload) => {
  console.log(
    "[firebase-messaging-sw.js] Mensagem recebida em background:",
    payload,
  );

  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: "icons/icon-192.png",
  };

  // Exibe a notificação
  self.registration.showNotification(notificationTitle, notificationOptions);
});
