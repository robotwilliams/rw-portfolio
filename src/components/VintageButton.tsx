import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface ButtonStyle {
  variant?: "face" | "teal" | "purple";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export type VintageButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & ButtonStyle;

const sizes = {
  sm: "px-2 py-1 text-xl",
  md: "px-4 py-2 text-xl",
  lg: "px-6 py-3 text-2xl",
};

// Also used by links that look like buttons
export function vintageButtonClass({
  variant = "teal",
  size = "md",
  className,
}: ButtonStyle = {}) {
  return cn(
    "vintage-button",
    `vintage-button-${variant}`,
    sizes[size],
    className
  );
}

export default function VintageButton({ variant, size, className, ...props }: VintageButtonProps) {
  return <button className={vintageButtonClass({ variant, size, className })} {...props} />;
}
