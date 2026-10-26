import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

// The one button set (asms-polaris-ui components.md). Secondary is the white bevelled button;
// primary is near-black and used once per view; critical is the red fill for confirms that end or
// void something. The shadcn names stay as aliases so no call site changes: default = primary,
// outline and secondary = secondary, ghost = tertiary, destructive = critical, link = plain.
const primary =
  "bg-primary bg-(image:--gradient-button) text-primary-foreground shadow-button-primary hover:bg-primary-hover hover:shadow-button-primary-hover active:bg-primary-hover active:bg-none"
const secondary =
  "bg-surface text-text shadow-button hover:bg-nav-selected hover:shadow-button-hover active:bg-surface-hover active:shadow-button-active aria-expanded:bg-surface-hover aria-expanded:shadow-button-active"
const tertiary =
  "bg-transparent text-text hover:bg-fill-transparent-hover active:bg-fill-transparent-selected aria-expanded:bg-fill-transparent-selected"
const critical =
  "bg-critical-fill bg-(image:--gradient-button) text-primary-foreground shadow-button-critical hover:brightness-95 active:bg-none"
const plain =
  "h-auto! bg-transparent px-1! text-text-link underline-offset-2 hover:underline"

const buttonVariants = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center gap-1 rounded-lg border-0 font-medium whitespace-nowrap no-underline transition-[background-color,box-shadow] outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-border-focus disabled:pointer-events-none disabled:bg-fill-transparent-hover disabled:bg-none disabled:text-text-disabled disabled:shadow-none aria-invalid:outline-2 aria-invalid:outline-critical-fill [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        primary,
        secondary,
        tertiary,
        critical,
        plain,
        default: primary,
        outline: secondary,
        ghost: tertiary,
        destructive: critical,
        link: plain,
        // The contextual save bar's two buttons, which sit on the dark top bar.
        "inverse-secondary":
          "bg-surface-inverse text-text-inverse shadow-button-dark hover:bg-icon",
        "inverse-primary":
          "bg-surface text-text shadow-button-light hover:bg-fill-secondary",
      },
      size: {
        default:
          "h-7 px-3 text-xs has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-5 gap-0.5 rounded-md px-1.5 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-6 px-2 text-xs has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5",
        lg: "h-8 px-3.5 text-sm has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5",
        icon: "size-7",
        "icon-xs": "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-7",
        "icon-lg": "size-8 [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
