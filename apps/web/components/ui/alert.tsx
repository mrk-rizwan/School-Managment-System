import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

// The one banner (Polaris). With a title it is the page banner of fee-collect-done.png: a
// tone-coloured strip holding the icon and the title, then a white body for the description and
// actions. Without a title it is the compact banner: a tinted surface with a tone-coloured icon.
// Tones: info (the default), success, warning, critical; `destructive` is kept as critical.
const critical =
  "[--alert-strip:var(--color-critical-fill)] [--alert-strip-text:var(--color-primary-foreground)] [--alert-surface:var(--color-critical-surface)] [--alert-icon:var(--color-critical-icon)]"
const info =
  "[--alert-strip:var(--color-info-strip)] [--alert-strip-text:var(--color-info-strip-text)] [--alert-surface:var(--color-info-surface)] [--alert-icon:var(--color-info-icon)]"

const alertVariants = cva(
  "group/alert relative grid w-full grid-cols-[auto_1fr] items-start gap-x-2 gap-y-0.5 overflow-hidden rounded-xl bg-(--alert-surface) p-3 text-left text-sm text-text shadow-card has-data-[slot=alert-action]:pr-12 has-data-[slot=alert-title]:gap-0 has-data-[slot=alert-title]:bg-surface has-data-[slot=alert-title]:p-0 *:[svg]:col-start-1 *:[svg]:row-start-1 *:[svg]:size-5 *:[svg]:shrink-0 *:[svg]:text-(--alert-icon) has-data-[slot=alert-title]:*:[svg]:box-content has-data-[slot=alert-title]:*:[svg]:h-auto has-data-[slot=alert-title]:*:[svg]:self-stretch has-data-[slot=alert-title]:*:[svg]:bg-(--alert-strip) has-data-[slot=alert-title]:*:[svg]:py-2.5 has-data-[slot=alert-title]:*:[svg]:pr-2 has-data-[slot=alert-title]:*:[svg]:pl-3 has-data-[slot=alert-title]:*:[svg]:text-(--alert-strip-text)",
  {
    variants: {
      variant: {
        info,
        success:
          "[--alert-strip:var(--color-success-fill)] [--alert-strip-text:var(--color-success-strip-text)] [--alert-surface:var(--color-success-surface)] [--alert-icon:var(--color-success-fill)]",
        warning:
          "[--alert-strip:var(--color-warning-strip)] [--alert-strip-text:var(--color-warning-strip-text)] [--alert-surface:var(--color-warning-surface)] [--alert-icon:var(--color-warning-icon)]",
        critical,
        default: info,
        destructive: critical,
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Alert({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        "col-span-2 row-start-1 min-h-10 self-stretch bg-(--alert-strip) px-3 py-2.5 font-semibold text-(--alert-strip-text) group-has-[>svg]/alert:col-span-1 group-has-[>svg]/alert:col-start-2 group-has-[>svg]/alert:pl-0 group-has-data-[slot=alert-action]/alert:pr-12 [&_a]:text-current [&_a]:underline",
        className
      )}
      {...props}
    />
  )
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "col-span-2 text-sm text-pretty text-text group-has-[>svg]/alert:col-span-1 group-has-[>svg]/alert:col-start-2 group-has-data-[slot=alert-title]/alert:col-span-2 group-has-data-[slot=alert-title]/alert:col-start-1 group-has-data-[slot=alert-title]/alert:px-4 group-has-data-[slot=alert-title]/alert:pt-3 group-has-data-[slot=alert-title]/alert:pb-4 [&_p:not(:last-child)]:mb-4",
        className
      )}
      {...props}
    />
  )
}

function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-action"
      className={cn("absolute top-1.5 right-2", className)}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription, AlertAction }
