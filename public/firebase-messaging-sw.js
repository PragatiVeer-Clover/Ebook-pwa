importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js')

firebase.initializeApp({
  apiKey:            'AIzaSyAPQC_1-4esMcrdqiIxj8hFlrqX-o9NkwI',
  authDomain:        'bookpwa-3300d.firebaseapp.com',
  projectId:         'bookpwa-3300d',
  storageBucket:     'bookpwa-3300d.firebasestorage.app',
  messagingSenderId: '209402669121',
  appId:             '1:209402669121:web:389c324fd032949c4afec0',
})

const messaging = firebase.messaging()

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title ?? 'PageTurner'
  const body  = payload.notification?.body  ?? 'You have a new notification'

  self.registration.showNotification(title, {
    body,
    icon:  '/icon-192.png',
    badge: '/icon-192.png',
    data:  payload.data ?? {},
  })
})
