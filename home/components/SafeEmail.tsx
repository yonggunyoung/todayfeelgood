"use client";

import { useEffect, useState, type ReactNode } from "react";

interface SafeEmailProps {
  user: string;
  domain: string;
  subject?: string;
  link?: boolean;
  children?: ReactNode;
}

/**
 * Renders an email address without triggering Cloudflare Email Address Obfuscation
 * DOM rewrites during SSR hydration (which otherwise cause React hydration errors #425/#418/#423).
 */
export function SafeEmail({ user, domain, subject, link = true, children }: SafeEmailProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <span>
        {user} [at] {domain}
        {children}
      </span>
    );
  }

  const addr = `${user}@${domain}`;
  if (!link) {
    return (
      <span>
        {addr}
        {children}
      </span>
    );
  }

  const href = subject ? `mailto:${addr}?subject=${encodeURIComponent(subject)}` : `mailto:${addr}`;
  return (
    <a href={href}>
      {addr}
      {children}
    </a>
  );
}
