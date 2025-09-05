"use client";
import { SessionProvider } from "next-auth/react";
import { AppProvider } from "./context/AppContext";

export default function Provider({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <AppProvider>{children}</AppProvider>
    </SessionProvider>
  );
}
