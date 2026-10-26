import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

// The one field box, shared by Input, NativeSelect and Textarea: #FDFDFD, a thin #8A8A8A border,
// 8px radius, 14px text, the blue focus ring, a red border and tint when invalid.
const fieldClass =
  "w-full min-w-0 rounded-lg border-[0.66px] border-input-border border-t-icon-secondary bg-input-bg text-base text-text transition-[border-color,box-shadow] outline-none placeholder:text-icon-secondary focus-visible:border-frame focus-visible:shadow-focus disabled:pointer-events-none disabled:cursor-not-allowed disabled:border-border-tertiary disabled:bg-surface-secondary disabled:text-text-disabled aria-invalid:border-critical-fill aria-invalid:bg-critical-surface"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        fieldClass,
        "h-8 px-2.5 py-1 file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-text",
        className
      )}
      {...props}
    />
  )
}

export { Input, fieldClass }
