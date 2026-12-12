import { useNavigate } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";

export function ProtectedRoute({
  children,
  adminOnly = false,
}: {
  children: ReactNode;
  adminOnly?: boolean;
}) {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) navigate({ to: "/login" });
    else if (adminOnly && user.role !== "admin") navigate({ to: "/" });
  }, [adminOnly, navigate, user]);

  if (!user || (adminOnly && user.role !== "admin")) return null;
  return <>{children}</>;
}
