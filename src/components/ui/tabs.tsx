"use client";
import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

// Radix doesn't expose "which tab is active" outside its own internal,
// scope-namespaced context — so we track it ourselves at this wrapper
// level. This is a separate, local context (not reaching into Radix's
// internals) purely so TabsTrigger can know whether it's the active one
// and drive the shared layoutId pill animation.
const ActiveTabContext = React.createContext<string | undefined>(undefined);
const TabsInstanceContext = React.createContext<string>("tabs");

const Tabs = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root>
>(({ value, defaultValue, onValueChange, ...props }, ref) => {
  const [active, setActive] = React.useState<string | undefined>(value ?? defaultValue);
  // Unique per <Tabs> instance so the layoutId pill never bleeds across
  // two independent tab groups if more than one is ever mounted at once.
  const instanceId = React.useId();

  React.useEffect(() => {
    if (value !== undefined) setActive(value);
  }, [value]);

  return (
    <TabsInstanceContext.Provider value={instanceId}>
      <ActiveTabContext.Provider value={active}>
        <TabsPrimitive.Root
          ref={ref}
          value={value}
          defaultValue={defaultValue}
          onValueChange={(v) => {
            setActive(v);
            onValueChange?.(v);
          }}
          {...props}
        />
      </ActiveTabContext.Provider>
    </TabsInstanceContext.Provider>
  );
});
Tabs.displayName = TabsPrimitive.Root.displayName;

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn("inline-flex h-11 items-center justify-start gap-1 rounded-lg bg-secondary p-1 overflow-x-auto", className)}
    {...props}
  />
));
TabsList.displayName = TabsPrimitive.List.displayName;

const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, children, value, ...props }, ref) => {
  const active = React.useContext(ActiveTabContext);
  const instanceId = React.useContext(TabsInstanceContext);
  const isActive = active === value;

  return (
    <TabsPrimitive.Trigger
      ref={ref}
      value={value}
      className={cn(
        "relative inline-flex items-center whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 press-feedback",
        isActive ? "text-foreground" : "text-muted-foreground",
        className
      )}
      {...props}
    >
      {isActive && (
        <motion.span
          layoutId={`tab-active-pill-${instanceId}`}
          className="absolute inset-0 rounded-md bg-card shadow-sm"
          transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
        />
      )}
      <span className="relative z-10">{children}</span>
    </TabsPrimitive.Trigger>
  );
});
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <TabsPrimitive.Content ref={ref} className={cn("mt-4 focus-visible:outline-none", className)} {...props}>
    <motion.div
      key={props.value}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", bounce: 0, duration: 0.25 }}
    >
      {children}
    </motion.div>
  </TabsPrimitive.Content>
));
TabsContent.displayName = TabsPrimitive.Content.displayName;

export { Tabs, TabsList, TabsTrigger, TabsContent };
