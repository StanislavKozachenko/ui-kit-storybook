import * as React from "react";
import { Input as ShadcnInput } from "@/shared/ui/shadcn/input";
import { cn } from "cn";

export interface InputProps extends React.ComponentProps<typeof ShadcnInput> {
    /** Подпись поля, связанная с `<input>` через `htmlFor`/`id`. */
    label?: string;
    /** Текст ошибки под полем; также выставляет `aria-invalid` и дополняет `aria-describedby`. */
    errorText?: string;
}

export function Input({
    className,
    type = "text",
    label,
    errorText,
    disabled,
    id,
    "aria-describedby": ariaDescribedBy,
    ...props
}: InputProps) {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    const isError = Boolean(errorText);
    const errorId = `${inputId}-error`;
    const describedBy = [ariaDescribedBy, isError ? errorId : undefined].filter(Boolean).join(" ") || undefined;

    return (
        <div className="w-full flex flex-col gap-1.5">
            {label && (
                <label
                    htmlFor={inputId}
                    className={cn(
                        "text-sm font-medium tracking-tight select-none",
                        disabled && "opacity-50 cursor-not-allowed",
                        isError && "text-error"
                    )}
                >
                    {label}
                </label>
            )}

            <ShadcnInput
                id={inputId}
                type={type}
                disabled={disabled}
                aria-invalid={isError}
                aria-describedby={describedBy}
                className={cn(
                    "transition-shadow duration-200",
                    "hover:border-ring/60",
                    "focus-visible:ring-2 focus-visible:ring-offset-2",

                    isError && [
                        "border-error",
                        "hover:border-error",
                        "focus-visible:border-error",
                        "focus-visible:ring-error",
                        "text-error",
                        "placeholder:text-error",
                        "aria-invalid:border-error",
                        "aria-invalid:ring-error/20",
                        "dark:aria-invalid:ring-error/40"
                    ],
                    className
                )}
                {...props}
            />

            {isError && (
                <span id={errorId} className="text-xs font-medium text-error transition-all">
                    {errorText}
                </span>
            )}
        </div>
    );
}
