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
import { auth, db, handleFirestoreError, OperationType } from "../firebase";
import { UserProfile } from "../types";

export interface AuthContextType {
  user: UserProfile | null;
  firebaseUser: User | null;
  loading: boolean;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (email: string, password: string, name: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfileData: (data: Partial<UserProfile>) => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Sync user profile from Firestore or construct placeholder fallback
  const syncUserProfile = async (fbUser: User) => {
    const userDocRef = doc(db, "users", fbUser.uid);
    try {
      const docSnap = await getDoc(userDocRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        const profile: UserProfile = {
          id: fbUser.uid,
          email: data.email || fbUser.email || "",
          name: data.name || fbUser.displayName || "TOTOO Intelligent Agent",
          avatar: data.avatar || fbUser.photoURL || "",
          tier: (data.tier as "Free" | "Pro" | "Enterprise") || "Free",
          joinedAt: data.joinedAt || new Date().toLocaleDateString(),
          promptsCount: data.promptsCount || 0,
          tokensEstimated: data.tokensEstimated || 0,
        };
        setUser(profile);
      } else {
        // Construct first-time registration profile record inside Firestore
        const newProfile: UserProfile = {
          id: fbUser.uid,
          email: fbUser.email || "",
          name: fbUser.displayName || fbUser.email?.split("@")[0] || "User",
          avatar: fbUser.photoURL || "",
          tier: "Free",
          joinedAt: new Date().toLocaleDateString(),
          promptsCount: 0,
          tokensEstimated: 0,
        };

        try {
          await setDoc(userDocRef, {
            ...newProfile,
            createdAt: serverTimestamp(),
          });
        } catch (setErr) {
          handleFirestoreError(setErr, OperationType.CREATE, `users/${fbUser.uid}`);
        }
        
        setUser(newProfile);
      }
    } catch (err) {
      console.warn("Firestore user profile synchronization fallback initiated:", err);
      // Client-side fallback mapping for local testing robustness
      const fallbackProfile: UserProfile = {
        id: fbUser.uid,
        email: fbUser.email || "local@totoo.ai",
        name: fbUser.displayName || fbUser.email?.split("@")[0] || "TOTOO Local User",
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
    // Monitor active session lifecycles safely
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        await syncUserProfile(fbUser);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithEmail = async (email: string, password: string) => {
    setLoading(true);
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      if (result.user) {
        await syncUserProfile(result.user);
      }
    } catch (error) {
      console.error("AuthContext Login Email Failure:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const registerWithEmail = async (email: string, password: string, name: string) => {
    setLoading(true);
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      if (result.user) {
        await updateProfile(result.user, { displayName: name });
        await syncUserProfile(result.user);
      }
    } catch (error) {
      console.error("AuthContext Register Email Failure:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      // Enforce signInWithPopup to avoid redirect frame isolation issues
      const result = await signInWithPopup(auth, provider);
      if (result.user) {
        await syncUserProfile(result.user);
      }
    } catch (error) {
      console.error("AuthContext Google Login Failure:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error) {
      console.error("AuthContext Password Reset Failure:", error);
      throw error;
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await signOut(auth);
      setFirebaseUser(null);
      setUser(null);
    } catch (error) {
      console.error("AuthContext Logout Failure:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateProfileData = async (data: Partial<UserProfile>) => {
    if (!firebaseUser || !user) return;
    const updatedProfile = { ...user, ...data };
    
    try {
      const docRef = doc(db, "users", firebaseUser.uid);
      await setDoc(docRef, data, { merge: true });
      setUser(updatedProfile);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${firebaseUser.uid}`);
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
    updateProfileData,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
