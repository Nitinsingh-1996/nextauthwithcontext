"use client"
import { signOut } from "next-auth/react";
import Link from "next/link";

export default function Header({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <nav className="p-4 bg-gray-200 flex justify-between items-center">
        <Link href="/">Home</Link>
        <Link href="/dashboard">Dashboard</Link>
        <button
          onClick={() => signOut()}
          className="mt-4 bg-red-500 text-white px-4 py-2"
        >
          Logout
        </button>
      </nav>
      <main className="p-6">{children}</main>
    </div>
  );
}
