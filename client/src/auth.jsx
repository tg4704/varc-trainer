import { createContext, useContext, useEffect, useState } from "react";
import * as api from "./api.js";
import { rotateGuestId } from "./guest.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On boot, if a token exists, validate it by fetching the current user.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!api.getToken()) {
        setLoading(false);
        return;
      }
      // Only a 401 means the token is dead. A server restart or a network
      // blip isn't a reason to log anyone out, so retry those a few times,
      // and if it's still down, keep the token for the next page load.
      try {
        for (let tries = 0; ; tries++) {
          try {
            const { user } = await api.fetchMe();
            if (!cancelled) setUser(user);
            break;
          } catch (e) {
            if (e.status === 401 || tries >= 3 || cancelled) throw e;
            await new Promise((r) => setTimeout(r, 800 * (tries + 1)));
          }
        }
      } catch (e) {
        if (e.status === 401) api.setToken(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // A 401 on an authenticated request (api.js's request()) means the token
  // died mid-session - expired, or the account was deleted/reset elsewhere.
  // Deliberately doesn't touch varc_active_session: unlike logout(), this
  // isn't the user choosing to leave, so an in-progress Drills/Coach session
  // should still be there to resume once they log back in.
  useEffect(() => {
    function handleSessionExpired() {
      setUser(null);
    }
    window.addEventListener("graspr:session-expired", handleSessionExpired);
    return () => window.removeEventListener("graspr:session-expired", handleSessionExpired);
  }, []);

  async function login(identifier, password) {
    const result = await api.login({ identifier, password });
    if (result.requiresVerification) {
      return { requiresVerification: true, email: result.email };
    }
    api.setToken(result.token);
    rotateGuestId(); // the server merged the guest's progress into the account
    setUser(result.user);
    return { requiresVerification: false };
  }

  // Email-code sign-in: also how new accounts are made (MVP_PLAN.md §3.16).
  async function loginWithCode(email, code) {
    const result = await api.emailVerify(email, code);
    api.setToken(result.token);
    rotateGuestId();
    setUser(result.user);
    return result;
  }

  async function register(username, email, password, name) {
    const result = await api.register({ username, email, password, name });
    if (result.requiresVerification) {
      return { requiresVerification: true, email: result.email };
    }
    api.setToken(result.token);
    setUser(result.user);
    return { requiresVerification: false };
  }

  // Called after OTP verification or password reset succeeds
  function loginWithToken(token, user) {
    api.setToken(token);
    rotateGuestId();
    setUser(user);
  }

  function logout() {
    api.setToken(null);
    rotateGuestId(); // whoever uses this browser next starts as a new guest
    localStorage.removeItem("varc_active_session");
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key?.startsWith("graspr:last-home-bento-autoscroll:")) {
        localStorage.removeItem(key);
      }
    }
    setUser(null);
  }

  function updateUser(updated) {
    setUser(updated);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, loginWithCode, register, logout, loginWithToken, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
