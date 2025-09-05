"use client";

import { useAppContext } from "@/app/context/AppContext";
import { useSession, signOut } from "next-auth/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const { users, setUsers } = useAppContext();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetch("https://dummyjson.com/posts")
        .then((res) => res.json())
        .then((res) => setUsers(res))
        .then(console.log);
    }
  }, [session]);
console.log(users,"users")
  if (status === "loading") return <p>Loading...</p>;
  if (!session) return null;

  // console.log(session)
  return (
    <div className="p-6">
      <h1 className="text-xl">Welcome, {session.user?.name}</h1>
      <Image
        src={session.user?.image || ""}
        alt="profile"
        width={80}
        height={80}
        priority
      />
      <p>Email: {session.user?.email}</p>
      <button
        onClick={() => signOut()}
        className="mt-4 bg-red-500 text-white px-4 py-2"
      >
        Logout
      </button>
      
    </div>
  );
}
