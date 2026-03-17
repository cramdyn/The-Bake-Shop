import * as React from "react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export const IosCard = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("ios-card", className)} {...props} />
  )
);
IosCard.displayName = "IosCard";

export const IosInput = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input ref={ref} className={cn("ios-input", className)} {...props} />
  )
);
IosInput.displayName = "IosInput";

interface IosButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "standard" | "pill" | "outline" | "ghost";
}

export const IosButton = React.forwardRef<HTMLButtonElement, IosButtonProps>(
  ({ className, variant = "standard", ...props }, ref) => {
    const baseClass = variant === "pill" ? "ios-pill" : "ios-button";
    const variantClass = variant === "outline" 
      ? "bg-transparent text-[#0071E3] border-[1.5px] border-[#0071E3]"
      : variant === "ghost"
      ? "bg-transparent text-[#0071E3]"
      : "";
      
    return (
      <button ref={ref} className={cn(baseClass, variantClass, className)} {...props} />
    );
  }
);
IosButton.displayName = "IosButton";

export const IosPageTransition = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.2, ease: "easeOut" }}
    className={cn("w-full h-full", className)}
  >
    {children}
  </motion.div>
);

export const IosBadge = ({ children, status }: { children: React.ReactNode, status: "pending" | "delivered" }) => {
  const isPending = status === "pending";
  return (
    <span className={cn(
      "px-3 py-1 text-[12px] font-semibold rounded-full",
      isPending 
        ? "bg-[#FF9500]/10 text-[#FF9500]" 
        : "bg-[#34C759]/10 text-[#1A7F37]"
    )}>
      {children}
    </span>
  );
};

export const Stepper = ({ 
  value, 
  onChange 
}: { 
  value: number; 
  onChange: (val: number) => void;
}) => {
  return (
    <div className="flex items-center space-x-3">
      <button 
        onClick={() => onChange(Math.max(0, value - 1))}
        className="w-[28px] h-[28px] flex items-center justify-center rounded-full border border-[#86868B] text-[#86868B] active:opacity-50 transition-opacity"
      >
        <span className="text-xl leading-none mt-[-2px]">-</span>
      </button>
      <span className="w-4 text-center font-medium text-[17px]">{value}</span>
      <button 
        onClick={() => onChange(value + 1)}
        className="w-[28px] h-[28px] flex items-center justify-center rounded-full bg-[#0071E3] text-white active:opacity-50 transition-opacity"
      >
        <span className="text-xl leading-none mt-[-2px]">+</span>
      </button>
    </div>
  );
}
