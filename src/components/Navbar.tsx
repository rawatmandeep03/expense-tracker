"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();

  return (
    <nav className="navbar">
      <Link href="/dashboard" className="navbar-brand">
        <span className="navbar-brand-icon">💸</span>
        <span>ExpenseFlow</span>
      </Link>

      <div className="navbar-nav">
        <Link
          href="/dashboard"
          className={`nav-link ${pathname === "/dashboard" ? "active" : ""}`}
        >
          📊 Dashboard
        </Link>
        <Link
          href="/calendar"
          className={`nav-link ${pathname === "/calendar" ? "active" : ""}`}
        >
          📅 Calendar
        </Link>
      </div>

      <div className="navbar-user">
        {session?.user ? (
          <>
            {session.user.image && (
              <img
                src={session.user.image}
                alt={session.user.name || "User"}
                className="user-avatar"
                referrerPolicy="no-referrer"
              />
            )}
            <button onClick={() => signOut({ callbackUrl: "/" })} className="btn-signout">
              Sign Out
            </button>
          </>
        ) : (
          <Link 
            href="/" 
            className="btn-signout" 
            style={{ color: "var(--accent)", borderColor: "var(--accent)", background: "rgba(124, 131, 255, 0.1)" }}
          >
            Sign in to Save
          </Link>
        )}
      </div>
    </nav>
  );
}
