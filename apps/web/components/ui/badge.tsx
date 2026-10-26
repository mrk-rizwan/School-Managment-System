import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

// The one badge: a 20px pill, light background, dark text. Status is never colour alone: the
// badge always carries a word, and `progress` adds the Polaris glyph (empty, half, full).
// The shadcn names stay as aliases: destructive = critical, the rest neutral.
const neutral = "bg-fill-transparent text-text-secondary"

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-lg px-2 py-0.5 text-xs font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-border-focus [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        neutral,
        success: "bg-success-bg text-success-text",
        info: "bg-info-bg text-info-text",
        attention: "bg-caution-bg text-caution-text",
        warning: "bg-warning-bg text-warning-text",
        critical: "bg-critical-bg text-critical-text",
        new: "bg-neutral-bg text-neutral-text",
        default: "bg-neutral-bg text-neutral-text",
        secondary: neutral,
        outline: neutral,
        ghost: neutral,
        destructive: "bg-critical-bg text-critical-text",
        link: "bg-transparent text-text-link underline-offset-2 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

type Progress = "incomplete" | "partial" | "complete"

function Badge({
  className,
  variant = "default",
  progress,
  render,
  children,
  ...props
}: useRender.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { progress?: Progress }) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
        children: (
          <>
            {progress && <ProgressPip progress={progress} />}
            {children}
          </>
        ),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

function ProgressPip({ progress }: { progress: Progress }) {
  return (
    <span
      aria-hidden="true"
      data-progress={progress}
      className="relative -ml-0.5 size-2 shrink-0 overflow-hidden rounded-[3px] border-[1.25px] border-current data-[progress=complete]:bg-current data-[progress=partial]:after:absolute data-[progress=partial]:after:inset-x-0 data-[progress=partial]:after:bottom-0 data-[progress=partial]:after:h-1/2 data-[progress=partial]:after:bg-current"
    />
  )
}

export { Badge, badgeVariants }
