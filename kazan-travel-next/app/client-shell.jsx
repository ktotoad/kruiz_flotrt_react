"use client";

import { useEffect, useState } from "react";
import RootShell from "./root-shell";

export default function ClientShell({ children }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <>{children}</>;
  }

  return <RootShell>{children}</RootShell>;
}
