import { createContext, useContext, useEffect, useRef, useState } from "react";
import { login, logout, me, signup } from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const signingInRef = useRef(false);
  const userRef = useRef(null);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    let cancelled = false;
    me()
      .then((data) => {
        if (cancelled) return;
        if (signingInRef.current) return;
        setUser(data?.user || null);
      })
      .catch(() => {
        if (cancelled) return;
        if (signingInRef.current) return;
        setUser(null);
      })
      .finally(() => {
        if (cancelled) return;
        if (signingInRef.current) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function signIn(payload) {
    signingInRef.current = true;
    try {
      const data = await login(payload);
      setUser(data.user);
      return data;
    } finally {
      signingInRef.current = false;
      setLoading(false);
    }
  }

  async function signUp(payload) {
    signingInRef.current = true;
    try {
      const data = await signup(payload);
      setUser(data.user);
      return data;
    } finally {
      signingInRef.current = false;
      setLoading(false);
    }
  }

  async function signOut() {
    await logout();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider.");
  return ctx;
}
