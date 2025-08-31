"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function ProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isAuth, setIsAuth] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token === "abcshshhd") {
      setIsAuth(true);
    } else {
      router.push("/login");
    }
  }, [router]);

  if (!isAuth) {
    return null;
  }

  return <>{children}</>;
}
