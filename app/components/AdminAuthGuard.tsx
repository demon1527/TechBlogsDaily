"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../lib/firebase/auth";

import { isAdminUser } from "../lib/firebase/admin";

export default function AdminAuthGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      // A failed token lookup counts as "not an administrator".
      const allowed = user
        ? await isAdminUser(user).catch(() => false)
        : false;

      setAuthorized(allowed);
      setChecking(false);

      if (!allowed && pathname !== "/admin/login") {
        router.replace("/admin/login");
      }

      if (allowed && pathname === "/admin/login") {
        router.replace("/admin");
      }
    });

    return () => unsubscribe();
  }, [pathname, router]);

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  if (checking || !authorized) {
    return (
      <div className="tp-admin-loading">
        <span>TECHBLOGSDAILY</span>
        <p>Checking administrator access...</p>
      </div>
    );
  }

  return <>{children}</>;
}

