"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { Loader2, Menu, X, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const pathname = usePathname();
    const [isAuthorized, setIsAuthorized] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        const checkAuth = () => {
            const userStr = localStorage.getItem("admin_user");
            if (!userStr) {
                router.push("/admin/login");
                return;
            }

            try {
                const user = JSON.parse(userStr);
                if (user && user.role === "badmin") {
                    setIsAuthorized(true);
                } else {
                    router.push("/admin/login");
                }
            } catch (e) {
                console.error("Auth check error:", e);
                router.push("/admin/login");
            }
        };

        checkAuth();
    }, [router]);

    // Close mobile menu on route change
    useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [pathname]);

    if (!isAuthorized) {
        return (
            <div className="flex items-center justify-center min-h-screen w-full bg-background">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-muted-foreground animate-pulse">Verifying authorization...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen w-full flex-col md:flex-row bg-background">
            {/* Desktop Sidebar */}
            <AdminSidebar />

            {/* Mobile Header */}
            <header className="flex h-16 items-center justify-between border-b px-4 md:hidden sticky top-0 bg-background/80 backdrop-blur-md z-30">
                <Link href="/admin" className="flex items-center gap-2 font-bold text-primary font-serif italic text-xl">
                    Faith Blog <span className="text-[10px] uppercase tracking-widest font-sans not-italic text-muted-foreground ml-1 font-medium bg-muted px-1.5 py-0.5 rounded">Admin</span>
                </Link>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    className="rounded-full hover:bg-muted"
                >
                    {isMobileMenuOpen ? <X className="h-6 w-6 text-primary" /> : <Menu className="h-6 w-6 text-primary" />}
                </Button>
            </header>

            {/* Mobile Menu Overlay */}
            {isMobileMenuOpen && (
                <div className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm md:hidden animate-in fade-in duration-300">
                    <div className="fixed inset-y-0 right-0 w-[280px] bg-card border-l shadow-2xl p-6 flex flex-col gap-8 animate-in slide-in-from-right duration-300">
                        <div className="flex items-center justify-between">
                            <span className="text-xl font-bold font-serif text-primary">Navigation</span>
                            <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(false)} className="rounded-full">
                                <X className="h-5 w-5" />
                            </Button>
                        </div>
                        
                        {/* Reusing Sidebar-like links style */}
                        <nav className="flex flex-col gap-2">
                           <Link 
                                href="/admin" 
                                className={cn(
                                    "flex items-center gap-3 px-4 py-3 rounded-2xl text-lg font-medium transition-all active:scale-95",
                                    pathname === "/admin" ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" : "text-muted-foreground hover:bg-muted"
                                )}
                            >
                                Dashboard
                            </Link>
                            <Link 
                                href="/admin/posts" 
                                className={cn(
                                    "flex items-center gap-3 px-4 py-3 rounded-2xl text-lg font-medium transition-all active:scale-95",
                                    pathname.startsWith("/admin/posts") ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" : "text-muted-foreground hover:bg-muted"
                                )}
                            >
                                Posts
                            </Link>
                            <Link 
                                href="/admin/settings" 
                                className={cn(
                                    "flex items-center gap-3 px-4 py-3 rounded-2xl text-lg font-medium transition-all active:scale-95",
                                    pathname === "/admin/settings" ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" : "text-muted-foreground hover:bg-muted"
                                )}
                            >
                                Settings
                            </Link>
                        </nav>

                        <div className="mt-auto pt-6 border-t">
                            <Button 
                                variant="outline" 
                                className="w-full justify-start gap-3 rounded-2xl h-14 text-red-500 border-red-100 hover:bg-red-50"
                                onClick={() => {
                                    localStorage.removeItem("admin_user");
                                    router.push("/admin/login");
                                }}
                            >
                                <LogOut className="h-5 w-5" />
                                Logout
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex flex-col flex-1 min-w-0">
                <main className="flex-1 p-4 md:p-6 lg:p-8 bg-muted/10 min-h-[calc(100vh-64px)] md:min-h-screen">{children}</main>
            </div>
        </div>
    );
}
