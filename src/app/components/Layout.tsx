import Link from "next/link";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <nav className="p-4 bg-gray-200 flex justify-between">
        <Link href="/">Home</Link>
        <Link href="/dashboard">Dashboard</Link>
        <Link href="/auth/login">Login</Link>
      </nav>
      <main className="p-6">{children}</main>
    </div>
  );
}
