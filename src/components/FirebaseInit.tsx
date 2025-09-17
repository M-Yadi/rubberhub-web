"use client";

import { useEffect } from "react";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged, signInAnonymously } from "firebase/auth";

export default function FirebaseInit() {
    useEffect(() => {
        const unsub = onAuthStateChanged(auth, (user) => {
            if (!user) signInAnonymously(auth).catch(console.error);
        });
        return () => unsub();
    }, []);
    return null;
}
