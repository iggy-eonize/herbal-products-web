"use client";

import { cn } from "@/lib/utils";

export interface PremiumCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "elevated" | "glass" | "outlined";
  hover?: boolean;
}

export function PremiumCard({
  className,
  variant = "default",
  hover = false,
  children,
  ...props
}: PremiumCardProps) {
  const variants = {
    default:
      "bg-card border border-border shadow-sm hover:shadow-md",
    elevated:
      "bg-card shadow-xl hover:shadow-2xl",
    glass:
      "bg-white/70 backdrop-blur-lg border border-white/20 shadow-xl hover:shadow-2xl",
    outlined:
      "bg-transparent border-2 border-border hover:border-primary/50",
  };

  return (
    <div
      className={cn(
        "rounded-2xl transition-all duration-300 overflow-hidden",
        variants[variant],
        hover && "hover:-translate-y-1",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function PremiumCardHeader({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("px-6 py-4 border-b border-border", className)} {...props}>
      {children}
    </div>
  );
}

export function PremiumCardContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("px-6 py-4", className)} {...props}>
      {children}
    </div>
  );
}

export function PremiumCardFooter({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("px-6 py-4 border-t border-border bg-muted/30", className)} {...props}>
      {children}
    </div>
  );
}
