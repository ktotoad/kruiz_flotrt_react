import React from "react";

export default function NextLink({ href, children, ...rest }) {
  return (
    <a href={href} {...rest}>
      {children}
    </a>
  );
}

export function usePathname() {
  return "/";
}

export function useRouter() {
  return {
    push() {},
    replace() {},
    back() {},
    forward() {},
    prefetch() {},
  };
}

export function useSearchParams() {
  return new URLSearchParams();
}

export function useParams() {
  return {};
}

export function useSelectedLayoutSegment() {
  return null;
}

export function redirect() {}

export function notFound() {}
