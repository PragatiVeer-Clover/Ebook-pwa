import { initializeApp } from 'firebase/app'
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth'
import type { User } from 'firebase/auth'
import { getMessaging, getToken, onMessage } from 'firebase/messaging'
import type { MessagePayload } from 'firebase/messaging'

const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId:     import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
}

export const app      = initializeApp(firebaseConfig)
export const auth     = getAuth(app)
const googleProvider  = new GoogleAuthProvider()

// ── Auth functions ──
export const loginWithEmail = (email: string, password: string) =>
  signInWithEmailAndPassword(auth, email, password)

export const registerWithEmail = async (name: string, email: string, password: string) => {
  const cred = await createUserWithEmailAndPassword(auth, email, password)
  await updateProfile(cred.user, { displayName: name })
  return cred
}

export const loginWithGoogle = () => signInWithPopup(auth, googleProvider)

export const logout = () => signOut(auth)

export const onAuthChange = (cb: (user: User | null) => void) =>
  onAuthStateChanged(auth, cb)

// ── Messaging ──
const isMessagingSupported = () =>
  typeof Notification !== 'undefined' &&
  'serviceWorker' in navigator &&
  'PushManager' in window

function getMsg() { return getMessaging(app) }

export async function requestNotificationPermission(): Promise<string | null> {
  if (!isMessagingSupported()) return null
  try {
    const permission = await Notification.requestPermission()
    if (permission !== 'granted') return null
    const token = await getToken(getMsg(), {
      vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
    })
    if (!token) { console.warn('No FCM token — check VAPID key'); return null }
    console.log('%c✅ FCM Token:', 'color:green;font-weight:bold', token)
    return token
  } catch (err) {
    console.error('❌ FCM error:', err)
    return null
  }
}

export function onForegroundMessage(callback: (payload: MessagePayload) => void) {
  if (!isMessagingSupported()) return () => {}
  return onMessage(getMsg(), callback)
}
