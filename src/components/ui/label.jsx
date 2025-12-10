
import * as React from "react"
import { cva } from "class-variance-authority"
import { cn } from "@/lib/utils"
// import * as LabelPrimitive from "@radix-ui/react-label" // Need to install if used, but simple label is fine.
// Actually standard Label primitive is better for accessibility.
// I will just use a styled label for now to avoid accidental dependency issues if install fails, but I already queued install.
// I'll assume valid install.

import * as LabelPrimitive from "@radix-ui/react-label"

const labelVariants = cva(
  "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
)

const Label = React.forwardRef(({ className, ...props }, ref) => (
  <LabelPrimitive.Root
    ref={ref}
    className={cn(labelVariants(), className)}
    {...props}
  />
))
Label.displayName = LabelPrimitive.Root.displayName

export { Label }
