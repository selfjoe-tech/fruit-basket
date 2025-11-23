// app/admin/layout.tsx (or wherever your DashboardLayout lives)
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, LogOut } from "lucide-react";

import UserDropdown from "@/app/components/admin/(dashboard)/user-dropdown";
import { inter } from "@/app/lib/fonts";
import "@/app/globals.css";

import { Sidebar, SidebarBody, SidebarLink } from "@/components/ui/sidebar";
import { getAdminLinks } from "@/app/lib/actions/dashboard-info/getAdminLinks";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  // null = loading, [] = loaded empty
  const [links, setLinks] = useState<any[] | null>(null);
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      const res = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include", // ensures cookies sent in browsers (same-origin)
        headers: { "Content-Type": "application/json" },
      });

      if (!res.ok) {
        console.error("Logout failed", await res.text());
        alert("Logout failed. Try again.");
        setLoggingOut(false);
        return;
      }

      // navigate to admin login page (replace in history so Back doesn't return to protected page)
      router.replace("/admin-login");
    } catch (err) {
      console.error("Logout error", err);
      alert("Logout failed. Check console.");
      setLoggingOut(false);
    }
  };

  useEffect(() => {
    setMobileOpen(false);
    let mounted = true;
    (async () => {
      try {
        const linksArray = await getAdminLinks();
        if (!mounted) return;
        setLinks(Array.isArray(linksArray) ? linksArray : []);
      } catch (err) {
        console.error("Failed to load admin links:", err);
        if (mounted) setLinks([]); // fallback
      }
    })();
    return () => {
      mounted = false;
    };
  }, [pathname]);

  // LinksList handles loading / empty state safely
  const LinksList = () => {
    if (links === null) {
      return (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-8 rounded bg-gray-100 w-40 animate-pulse" />
          ))}
        </div>
      );
    }
    if (links.length === 0) {
      return <div className="text-sm text-gray-500">No links found</div>;
    }
    return (
      <div className="flex flex-col gap-2">
        {links.map((l: any) => (
          <SidebarLink
            key={l.href || l.label}
            link={{ label: l.label, href: l.href, icon: l.icon }}
          />
        ))}
      </div>
    );
  };

  function MotionSpanIfNeeded({
    children,
    className,
  }: {
    children: React.ReactNode;
    className?: string;
  }) {
    return <span className={className}>{children}</span>;
  }

  return (
    // keep the same HTML structure you already like
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} antialiased`}>
        <div className="min-h-screen flex bg-gray-50">
          {/* MOBILE overlay */}
          <div
            className={`fixed inset-0 z-40 bg-black transition-opacity duration-300 ${
              mobileOpen ? "opacity-50" : "opacity-0 pointer-events-none"
            }`}
            onClick={() => setMobileOpen(false)}
          />

          {/* Mobile drawer */}
          <div
            className={`fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out md:hidden ${
              mobileOpen ? "translate-x-0" : "-translate-x-full"
            }`}
          >
            <Sidebar open={mobileOpen} setOpen={setMobileOpen}>
              <SidebarBody className="justify-between gap-6 p-4 h-full">
                <div className="flex flex-1 flex-col overflow-y-auto">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                      <div className="h-5 w-6 rounded-tl-lg rounded-tr-sm rounded-br-lg rounded-bl-sm bg-black" />
                      <span className="font-medium">The Fruit Basket Admin</span>
                    </div>
                  </div>

                  {/* Use LinksList() here — it handles loading/empty safely */}
                  <LinksList />

                  {/* bottom logout */}
                </div>

                <div>
                  <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 text-gray-700 w-full"
                    aria-label="Logout"
                    type="button"
                  >
                    <LogOut className="h-5 w-5 shrink-0 text-neutral-700" />
                    <span className="ml-2">
                      {loggingOut ? "Logging out..." : "Logout"}
                    </span>
                  </button>
                </div>
              </SidebarBody>
            </Sidebar>
          </div>

          {/* Desktop sidebar */}
          <div className="hidden md:block">
            <div className="group flex h-full">
              <div
                className="flex flex-col transition-all duration-200 ease-in-out bg-white border-r border-gray-200 shadow-sm
                           w-16 group-hover:w-64 overflow-hidden"
                style={{ minHeight: "100vh" }}
              >
                <Sidebar open={true} setOpen={() => {}}>
                  <SidebarBody className="justify-between gap-6 p-4 h-full">
                    <div className="flex flex-1 flex-col overflow-y-auto">
                      <div className="fixed flex items-center justify-between mb-6">
                        <div className="flex items-center gap-2">
                          <div className="h-5 w-6 rounded-tl-lg rounded-tr-sm rounded-br-lg rounded-bl-sm bg-black" />
                          <MotionSpanIfNeeded className="hidden group-hover:inline-block font-medium text-base">
                            The Fruit Basket Admin
                          </MotionSpanIfNeeded>
                        </div>
                      </div>

                      {/* Links: guard mapping with optional chaining so it won't crash while loading */}
                      <div className="mt-10 fixed flex flex-col gap-2">
                        {links?.map((l) => {
                          const active = pathname === l.href;
                          return (
                            <Link
                              key={l.href || l.label}
                              href={l.href ?? "#"}
                              className={`flex items-center gap-3 py-2 rounded-lg transition ${
                                active
                                  ? "bg-turquoise-100 text-turquoise-700 font-medium"
                                  : "hover:bg-gray-100 text-gray-700"
                              }`}
                            >
                              <span className="flex items-center justify-center">{l.icon}</span>
                              <span className="truncate transition-opacity duration-200 ease-in-out opacity-0 group-hover:opacity-100">
                                {l.label}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>

                    {/* bottom item (logout) */}
                    <div>
                      <button
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 text-gray-700 w-full"
                        aria-label="Logout"
                        type="button"
                      >
                        <LogOut className="h-5 w-5 shrink-0 text-neutral-700" />
                        <span className="ml-2">
                          {loggingOut ? "Logging out..." : "Logout"}
                        </span>
                      </button>
                    </div>
                  </SidebarBody>
                </Sidebar>
              </div>
            </div>
          </div>

          {/* MAIN CONTENT */}
          <div className="flex-1 flex flex-col">
            <header className="sticky top-0 z-30 flex items-center justify-between border-b border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2">
                <button className="md:hidden p-2 rounded hover:bg-gray-100" onClick={() => setMobileOpen(true)} aria-label="Open menu">
                  <Menu size={22} />
                </button>
              </div>

            </header>

            <main className="flex-1 p-6">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
