import { createContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../services/firebase";
import { logoutUser } from "../services/authService";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubProfile = null;

    const unsubAuth = onAuthStateChanged(auth, (firebaseUser) => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      if (!firebaseUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      // بنسمع لمستند المستخدم في Firestore عشان ناخد الدور والاسم
      unsubProfile = onSnapshot(
        doc(db, "users", firebaseUser.uid),
        (snap) => {
          if (!snap.exists()) {
            console.warn("مفيش مستند للمستخدم ده في Firestore:", firebaseUser.uid);
          }
          setUser(snap.exists() ? { uid: firebaseUser.uid, ...snap.data() } : null);
          setLoading(false);
        },
        (err) => {
          console.error("خطأ في قراءة المستخدم من Firestore:", err.code, err.message);
          setUser(null);
          setLoading(false);
        }
      );
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, role: user?.role ?? null, loading, logout: logoutUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}