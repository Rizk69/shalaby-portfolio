"use client";

import { usePathname } from "next/navigation";

/** The exact error Flutter's Navigator throws for an unknown route. */
export function RouteError() {
  const pathname = usePathname() ?? "/";
  return (
    <pre
      dir="ltr"
      className="mb-8 overflow-x-auto rounded-xl border border-destructive/50 bg-destructive/10 px-4 py-3 font-mono text-[12.5px] leading-relaxed text-red-200 whitespace-pre-wrap">
      {`══╡ EXCEPTION CAUGHT BY WIDGETS LIBRARY ╞══
Could not find a generator for route
RouteSettings("${pathname}", null)`}
    </pre>
  );
}
