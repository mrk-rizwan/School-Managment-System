import * as React from "react"
import { ChevronDownIcon } from "lucide-react"
import { cn } from "cn"
import { fieldClass } from "@/components/ui/input"

// A styled native <select>, matching Input. Native on purpose: long option lists (time zones)
// get the browser's type-ahead and the platform picker on touch screens.
function NativeSelect({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <div className={cn("relative w-full", className)} data-slot="native-select-wrapper">
      <select
        data-slot="native-select"
        className={cn(fieldClass, "h-8 appearance-none py-1 pr-8 pl-2.5")}
        {...props}
      />
      <ChevronDownIcon
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-icon"
      />
    </div>
  )
}

export { NativeSelect }
