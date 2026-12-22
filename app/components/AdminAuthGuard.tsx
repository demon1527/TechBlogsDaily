"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../lib/firebase/auth";

import { ADMIN_UIDS } from "../lib/firebase/admin";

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
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      const allowed = !!user && ADMIN_UIDS.includes(user.uid);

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

