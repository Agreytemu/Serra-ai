/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from "react";
import { 
  User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db, handleFirestoreError, OperationType } from "../lib/firebase";
import { UserProfile } from "../types";

interface AuthContextType {
  user: UserProfile | null;
  firebaseUser: User | null;
  loading: boolean;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (email: string, password: string, name: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  updateLocalProfile: (claims: Partial<UserProfile>) => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Sync user profile from Firestore or local fallback
  const syncUserProfile = async (fbUser: User) => {
    const userDocRef = doc(db, "users", fbUser.uid);
    try {
      const docSnap = await getDoc(userDocRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        const profile: UserProfile = {
          id: fbUser.uid,
          email: data.email || fbUser.email || "",
          name: data.name || fbUser.displayName || "Sandbox Observer",
          avatar: data.avatar || fbUser.photoURL || "",
          tier: (data.tier as "Free" | "Pro" | "Enterprise") || "Free",
          joinedAt: data.joinedAt || new Date().toLocaleDateString(),
          promptsCount: data.promptsCount || 0,
          tokensEstimated: data.tokensEstimated || 0,
        };
        setUser(profile);
      } else {
        // Create initial Firestore user profile on first-time login
        const initialProfile: UserProfile = {
          id: fbUser.uid,
          email: fbUser.email || "",
          name: (fbUser.displayName || fbUser.email?.split("@")[0] || "Observer").toUpperCase(),
          avatar: fbUser.photoURL || "",
          tier: "Pro", // Grant Pro tier initially in sandbox
          joinedAt: new Date().toLocaleDateString(),
          promptsCount: 0,
          tokensEstimated: 0,
        };

        await setDoc(userDocRef, {
          ...initialProfile,
          createdAt: serverTimestamp(),
        });
        
        setUser(initialProfile);
      }
    } catch (err) {
      console.warn("Firestore profile sync unavailable (or Firebase config is sandbox default). Synchronizing client-side proxy:", err);
      // Fallback local schema for sandbox testing when DB is un-provisioned
      const fallbackProfile: UserProfile = {
        id: fbUser.uid,
        email: fbUser.email || "guest@totoo.ai",
        name: (fbUser.displayName || fbUser.email?.split("@")[0] || "Sandbox Guest").toUpperCase(),
        avatar: fbUser.photoURL || "",
        tier: "Pro",
        joinedAt: new Date().toLocaleDateString(),
        promptsCount: 0,
        tokensEstimated: 0,
      };
      setUser(fallbackProfile);
    }
  };

  useEffect(() => {
    // Listen to Firebase account session cycles
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        await syncUserProfile(fbUser);
      } else {
        // Fallback checks for local bypass guest
        const localUser = localStorage.getItem("totoo_user");
        if (localUser) {
          setUser(JSON.parse(localUser));
        } else {
          setUser(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithEmail = async (email: string, password: string) => {
    try {
      setLoading(true);
      const credential = await signInWithEmailAndPassword(auth, email, password);
      if (credential.user) {
        await syncUserProfile(credential.user);
      }
    } catch (err: any) {
      console.error("Firebase Login Credential Failure: ", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const registerWithEmail = async (email: string, password: string, name: string) => {
    try {
      setLoading(true);
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      if (credential.user) {
        // Update auth profile display-name string
        await updateProfile(credential.user, { displayName: name });
        await syncUserProfile(credential.user);
      }
    } catch (err: any) {
      console.error("Firebase Registration Claim Failure: ", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    try {
      setLoading(true);
      const provider = new GoogleAuthProvider();
      // Using popup signIn configuration as mandated by sandbox guidelines
      const credential = await signInWithPopup(auth, provider);
      if (credential.user) {
        await syncUserProfile(credential.user);
      }
    } catch (err: any) {
      console.error("Google Auth Node Popup Failure: ", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (err: any) {
      console.error("Password Reset Service Failure: ", err);
      throw err;
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      await signOut(auth);
      setUser(null);
      setFirebaseUser(null);
      localStorage.removeItem("totoo_user");
    } catch (err: any) {
      console.error("Sign Out Operation Failure: ", err);
    } finally {
      setLoading(false);
    }
  };

  const updateLocalProfile = async (claims: Partial<UserProfile>) => {
    if (!user) return;
    const updated = { ...user, ...claims };
    setUser(updated);
    
    // Attempt Firestore persistence if logged in
    if (firebaseUser) {
      try {
        const userDocRef = doc(db, "users", firebaseUser.uid);
        await setDoc(userDocRef, claims, { merge: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
      }
    } else {
      localStorage.setItem("totoo_user", JSON.stringify(updated));
    }
  };

  const value: AuthContextType = {
    user,
    firebaseUser,
    loading,
    loginWithEmail,
    registerWithEmail,
    loginWithGoogle,
    resetPassword,
    logout,
    updateLocalProfile
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be called inside an AuthProvider scope.");
  }
  return context;
}
