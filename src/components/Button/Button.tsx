import * as React from "react";
import { Button as ShadcnButton } from "@/shared/ui/shadcn/button";
import { cn } from "cn";

export interface ButtonProps extends React.ComponentProps<typeof ShadcnButton> {
    /** Показывает деструктивный вид (`variant="destructive"`) независимо от переданного `variant`. */
    error?: boolean;
}

export function Button({ className, error, variant, ...props }: ButtonProps) {
    const resolvedVariant = error ? "destructive" : variant;

    return (
        <ShadcnButton
            variant={resolvedVariant}
            className={cn(
                "cursor-pointer",
                "transition-colors duration-200",
                "focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                "focus-visible:outline-hidden",
                resolvedVariant === "destructive" &&
                    "focus-visible:ring-error dark:focus-visible:ring-error",
                className
            )}
            {...props}
        />
    );
}
