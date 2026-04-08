"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { LoaderOverlay } from "@/components/ui/loaders";
import {
  LayoutDashboard,
  Users,
  Banknote,
  Briefcase,
  UserCircle,
  Users2,
  History,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Bell,
  Search,
  Scissors,
  Shield,
  Shirt,
  Ruler,
  Gem,
  Package,
  ArrowRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type GlobalSearchEntry = {
  title: string;
  description: string;
  href: string;
  keywords: string[];
};

const sidebarLinks = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { name: "Users", href: "/dashboard/users", icon: Users },
  { name: "Employees", href: "/dashboard/employees", icon: Users2 },
  { name: "Customers", href: "/dashboard/customers", icon: UserCircle },
  { name: "Material Items", href: "/dashboard/material-items", icon: Package },
  { name: "Adjustment Rules", href: "/dashboard/adjustment-rules", icon: Ruler },
  { name: "Suit Types", href: "/dashboard/suit-types", icon: Gem },
  { name: "Suit Orders", href: "/dashboard/suit-orders", icon: Shirt },
  { name: "Job Roles", href: "/dashboard/jobs", icon: Briefcase },
  { name: "Salary Bands", href: "/dashboard/salary-bands", icon: Banknote },
  { name: "Profile", href: "/dashboard/profile", icon: Shield },
  { name: "Audit Trail", href: "/dashboard/audit-logs", icon: History },
];

const globalSearchEntries: GlobalSearchEntry[] = [
  {
    title: "Dashboard Overview",
    description: "System snapshots and top-level metrics",
    href: "/dashboard",
    keywords: ["overview", "dashboard", "home", "metrics"],
  },
  {
    title: "Users",
    description: "Manage access and accounts",
    href: "/dashboard/users",
    keywords: ["users", "accounts", "auth", "roles"],
  },
  {
    title: "Employees",
    description: "Employee records and assignment data",
    href: "/dashboard/employees",
    keywords: ["employees", "staff", "people"],
  },
  {
    title: "Customers",
    description: "Customer management and profiles",
    href: "/dashboard/customers",
    keywords: ["customers", "clients", "buyers"],
  },
  {
    title: "Material Items",
    description: "Material catalog and pricing",
    href: "/dashboard/material-items",
    keywords: ["materials", "catalog", "fabric", "stock"],
  },
  {
    title: "Adjustment Rules",
    description: "Measurement-driven material adjustments",
    href: "/dashboard/adjustment-rules",
    keywords: ["rules", "adjustments", "measurements"],
  },
  {
    title: "Suit Types",
    description: "Blueprints, components and templates",
    href: "/dashboard/suit-types",
    keywords: ["suit", "types", "blueprints", "templates"],
  },
  {
    title: "Suit Orders",
    description: "Order workflow from measurement to delivery",
    href: "/dashboard/suit-orders",
    keywords: ["orders", "workflow", "tailoring", "production"],
  },
  {
    title: "Job Roles",
    description: "Configure internal role catalog",
    href: "/dashboard/jobs",
    keywords: ["jobs", "roles", "positions"],
  },
  {
    title: "Salary Bands",
    description: "Compensation brackets and setup",
    href: "/dashboard/salary-bands",
    keywords: ["salary", "bands", "pay"],
  },
  {
    title: "Profile",
    description: "Your account profile and password settings",
    href: "/dashboard/profile",
    keywords: ["profile", "account", "settings"],
  },
  {
    title: "Audit Trail",
    description: "Activity logs and actions",
    href: "/dashboard/audit-logs",
    keywords: ["audit", "logs", "history"],
  },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [pendingPath, setPendingPath] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const isRouteLoading = Boolean(pendingPath && pendingPath !== pathname);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);

  const avatarUrl = "/profile-avatar.svg";

  const quickSearchResults = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    if (!term) {
      return globalSearchEntries.slice(0, 6);
    }

    return globalSearchEntries
      .filter((entry) => {
        if (entry.title.toLowerCase().includes(term)) return true;
        if (entry.description.toLowerCase().includes(term)) return true;
        return entry.keywords.some((keyword) => keyword.includes(term));
      })
      .slice(0, 8);
  }, [searchQuery]);

  const contextualSearchResults = useMemo(() => {
    const term = searchQuery.trim();
    if (!term) return [];

    const encoded = encodeURIComponent(term);
    return [
      {
        title: `Search users for \"${term}\"`,
        description: "Open user results filtered by your query",
        href: `/dashboard/users?query=${encoded}`,
      },
      {
        title: `Search material catalog for \"${term}\"`,
        description: "Open material items filtered by your query",
        href: `/dashboard/material-items?query=${encoded}`,
      },
      {
        title: `Find suit order number \"${term}\"`,
        description: "Open suit orders and search by order number",
        href: `/dashboard/suit-orders?orderNumber=${encoded}`,
      },
    ];
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!searchContainerRef.current) return;
      if (searchContainerRef.current.contains(event.target as Node)) return;
      setShowSearchResults(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const navigateToPath = (href: string) => {
    setShowSearchResults(false);
    setPendingPath(href);
    router.push(href);
  };

  return (
    <div className="relative flex h-screen overflow-hidden">
      <AnimatePresence>
        {isMobileSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-background/65 backdrop-blur-sm lg:hidden"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={{ width: isSidebarExpanded ? 268 : 84 }}
        className={cn(
          "fixed left-0 top-0 z-40 flex h-full flex-col border-r border-border/70 bg-sidebar text-sidebar-foreground shadow-xl lg:static lg:translate-x-0",
          "transition-all duration-300",
          isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full",
          "lg:flex"
        )}
      >
        <div className="flex h-16 items-center border-b border-sidebar-border px-4">
          <div className="rounded-lg bg-sidebar-primary/15 p-2 text-sidebar-primary">
            <Scissors className="h-5 w-5" />
          </div>
          {isSidebarExpanded && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="ml-3 flex-1"
            >
              <p className="text-sm font-semibold tracking-tight">Wakhy</p>
            </motion.div>
          )}
        </div>

        <div className="px-3 pb-2 pt-4">
          {isSidebarExpanded && (
            <p className="px-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Navigation</p>
          )}
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {sidebarLinks.map((link) => {
            const isActive = pathname === link.href;
            const Icon = link.icon;

            return (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => {
                  setIsMobileSidebarOpen(false);
                  if (pathname !== link.href) {
                    setPendingPath(link.href);
                  }
                }}
                className={cn(
                  "flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition",
                  isActive
                    ? "bg-sidebar-primary/15 text-sidebar-primary"
                    : "text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
              >
                <Icon className={cn("h-4.5 w-4.5 shrink-0", !isSidebarExpanded && "mx-auto")} />
                {isSidebarExpanded && (
                  <motion.span
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="ml-3 truncate"
                  >
                    {link.name}
                  </motion.span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-sidebar-border p-4">
          {isSidebarExpanded ? (
            <div className="rounded-xl border border-sidebar-border bg-sidebar-accent/55 p-2.5">
              <div className="flex items-center gap-3">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={avatarUrl} alt={user?.fullName || "User"} />
                  <AvatarFallback className="bg-sidebar-primary/20 text-sidebar-primary text-xs font-semibold">
                    {user?.firstName?.charAt(0) || "U"}
                    {user?.lastName?.charAt(0) || "S"}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{user?.fullName || "User"}</p>
                  <p className="truncate text-xs text-muted-foreground capitalize">
                    {(user?.role || "WORKER").toLowerCase().replace("_", " ")}
                  </p>
                </div>
              </div>

              <Button onClick={logout} variant="ghost" className="mt-2 h-8 w-full justify-start text-destructive hover:bg-destructive/10">
                <LogOut className="mr-2 h-4 w-4" />
                Sign out
              </Button>
            </div>
          ) : (
            <div className="flex justify-center">
              <Avatar className="h-9 w-9">
                <AvatarImage src={avatarUrl} alt={user?.fullName || "User"} />
                <AvatarFallback className="bg-sidebar-primary/20 text-sidebar-primary text-xs font-semibold">
                  {user?.firstName?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
            </div>
          )}
        </div>
      </motion.aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between border-b border-border/70 bg-background/90 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setIsMobileSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="hidden lg:inline-flex"
              onClick={() => setIsSidebarExpanded((prev) => !prev)}
            >
              {isSidebarExpanded ? <PanelLeftClose className="h-4.5 w-4.5" /> : <PanelLeftOpen className="h-4.5 w-4.5" />}
            </Button>
            <div ref={searchContainerRef} className="relative ml-2 hidden w-full max-w-xl md:block">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search pages, modules, and records..."
                className="h-9 border-border/60 bg-muted/35 pl-9"
                value={searchQuery}
                onFocus={() => setShowSearchResults(true)}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setShowSearchResults(true);
                }}
              />

              {showSearchResults && (
                <div className="absolute left-0 right-0 top-11 z-40 overflow-hidden rounded-xl border border-border bg-popover shadow-xl">
                  <div className="max-h-96 overflow-y-auto p-2">
                    <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Quick Navigation
                    </p>
                    {quickSearchResults.length === 0 ? (
                      <p className="px-2 py-3 text-sm text-muted-foreground">No matching modules found.</p>
                    ) : (
                      quickSearchResults.map((result) => (
                        <button
                          key={result.href}
                          type="button"
                          className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left transition hover:bg-muted/60"
                          onClick={() => navigateToPath(result.href)}
                        >
                          <div>
                            <p className="text-sm font-medium">{result.title}</p>
                            <p className="text-xs text-muted-foreground">{result.description}</p>
                          </div>
                          <ArrowRight className="h-4 w-4 text-muted-foreground" />
                        </button>
                      ))
                    )}

                    {contextualSearchResults.length > 0 && (
                      <>
                        <div className="my-2 h-px bg-border" />
                        <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          Search Actions
                        </p>
                        {contextualSearchResults.map((result) => (
                          <button
                            key={result.href}
                            type="button"
                            className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left transition hover:bg-muted/60"
                            onClick={() => navigateToPath(result.href)}
                          >
                            <div>
                              <p className="text-sm font-medium">{result.title}</p>
                              <p className="text-xs text-muted-foreground">{result.description}</p>
                            </div>
                            <ArrowRight className="h-4 w-4 text-muted-foreground" />
                          </button>
                        ))}
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-4.5 w-4.5" />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-primary" />
            </Button>

            <ThemeToggle />

            <DropdownMenu>
              <DropdownMenuTrigger className="ml-2 flex h-9 w-9 items-center justify-center rounded-full outline-none transition-colors hover:bg-muted/50">
                <Avatar className="h-9 w-9 pointer-events-none">
                  <AvatarImage src={avatarUrl} alt={user?.fullName || "User"} />
                  <AvatarFallback className="bg-primary/15 text-primary text-xs font-semibold">
                    {user?.firstName?.charAt(0) || "U"}
                    {user?.lastName?.charAt(0) || "S"}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user?.fullName || "User"}</p>
                      <p className="text-xs leading-none text-muted-foreground">{user?.role || "User Role"}</p>
                    </div>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => {
                    navigateToPath("/dashboard/profile");
                  }}
                  className="cursor-pointer"
                >
                  Go to profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="cursor-pointer font-medium text-destructive focus:bg-destructive/10 focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sign out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="relative flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {children}
          {isRouteLoading && <LoaderOverlay />}
        </main>
      </div>
    </div>
  );
}
