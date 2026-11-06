import type { ReactNode } from "react";

interface EyebrowProps {
  children: ReactNode;
  tone?: "light" | "dark";
  /** Show the trailing hairline rule. */
  rule?: boolean;
}

export function Eyebrow({ children, tone = "dark", rule = false }: EyebrowProps) {
  return (
    <p className={tone === "light" ? "eyebrow light" : "eyebrow"}>
      {children}
      {rule ? <span /> : null}
    </p>
  );
}
