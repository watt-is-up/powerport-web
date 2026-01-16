import React from "react";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost";
};

export function Button({ variant = "primary", className = "", ...props }: Props) {
  const base =
    "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium transition " +
    "focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed";

  const styles =
    variant === "primary"
      ? "bg-black text-white hover:bg-neutral-800 focus:ring-neutral-400"
      : "bg-transparent text-black hover:bg-neutral-100 focus:ring-neutral-300";

  return <button className={`${base} ${styles} ${className}`} {...props} />;
}
