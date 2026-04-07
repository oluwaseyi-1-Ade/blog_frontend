"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

import { Loader2, Save, KeyRound, User as UserIcon, Globe } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";

export default function AdminSettingsPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [isPasswordLoading, setIsPasswordLoading] = useState(false);
    const [adminUser, setAdminUser] = useState({ name: "", email: "" });
    
    const [passwordData, setPasswordData] = useState({
        oldPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    useEffect(() => {
        const userStr = localStorage.getItem("admin_user");
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                setAdminUser({
                    name: user.name || "Admin",
                    email: user.email || ""
                });
            } catch (e) {
                console.error("Failed to parse admin user", e);
            }
        }
    }, []);

    async function handleSaveProfile(e: React.FormEvent) {
        e.preventDefault();
        setIsLoading(true);
        // Placeholder for profile update (profile update is disabled as per request)
        setTimeout(() => {
            setIsLoading(false);
            toast.info("Profile updates are currently restricted.");
        }, 1000);
    }

    async function handlePasswordChange(e: React.FormEvent) {
        e.preventDefault();
        
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error("New passwords do not match.");
            return;
        }

        if (passwordData.newPassword.length < 6) {
            toast.error("Password must be at least 6 characters.");
            return;
        }

        setIsPasswordLoading(true);
        try {
            if (!adminUser.email) {
                toast.error("Could not verify your email. Please log in again.");
                return;
            }

            await api.admin.changePassword({
                email: adminUser.email,
                old_password: passwordData.oldPassword,
                new_password: passwordData.newPassword
            });

            toast.success("Password changed successfully!");
            setPasswordData({
                oldPassword: "",
                newPassword: "",
                confirmPassword: ""
            });
        } catch (error: any) {
            console.error("Password change error:", error);
            toast.error(error.response?.data?.message || "Failed to change password.");
        } finally {
            setIsPasswordLoading(false);
        }
    }

    return (
        <div className="space-y-10 max-w-4xl animate-in fade-in duration-700 pb-20">
            <div className="space-y-2">
                <h1 className="text-4xl font-bold font-serif tracking-tight text-primary">Settings</h1>
                <p className="text-muted-foreground text-lg">Manage your account security and preferences.</p>
            </div>

            <div className="grid gap-8">
                {/* Profile Settings */}
                <Card className="border-none shadow-sm bg-card/50 backdrop-blur-sm overflow-hidden">
                    <CardHeader className="border-b border-border/10">
                        <div className="flex items-center gap-2 text-primary mb-1">
                            <UserIcon className="h-4 w-4" />
                            <CardTitle className="text-xl">Profile Information</CardTitle>
                        </div>
                        <CardDescription>Your account credentials (view-only).</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <form onSubmit={handleSaveProfile} className="space-y-6">
                            <div className="grid gap-6 md:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Display Name</label>
                                    <Input 
                                        value={adminUser.name} 
                                        disabled 
                                        className="h-12 bg-muted/50 border-border/30 rounded-xl cursor-not-allowed opacity-80" 
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Email</label>
                                    <Input 
                                        value={adminUser.email} 
                                        type="email" 
                                        disabled 
                                        className="h-12 bg-muted/50 border-border/30 rounded-xl cursor-not-allowed opacity-80" 
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end opacity-50">
                                <Button type="submit" disabled className="rounded-xl px-8 h-11 bg-primary hover:bg-primary/90 transition-all font-semibold">
                                    <Save className="mr-2 h-4 w-4" />
                                    Update Profile
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Password Settings */}
                <Card className="border-none shadow-sm bg-card/50 backdrop-blur-sm overflow-hidden">
                    <CardHeader className="border-b border-border/10">
                        <div className="flex items-center gap-2 text-primary mb-1">
                            <KeyRound className="h-4 w-4" />
                            <CardTitle className="text-xl">Change Password</CardTitle>
                        </div>
                        <CardDescription>Ensure your account is secure with a strong password.</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <form onSubmit={handlePasswordChange} className="space-y-6">
                            <div className="grid gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Current Password</label>
                                    <Input 
                                        type="password" 
                                        placeholder="Enter current password" 
                                        className="h-12 bg-background/50 border-border/30 rounded-xl"
                                        required
                                        value={passwordData.oldPassword}
                                        onChange={(e) => setPasswordData({...passwordData, oldPassword: e.target.value})}
                                    />
                                </div>
                                <div className="grid gap-6 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">New Password</label>
                                        <Input 
                                            type="password" 
                                            placeholder="Enter new password" 
                                            className="h-12 bg-background/50 border-border/30 rounded-xl"
                                            required
                                            value={passwordData.newPassword}
                                            onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Confirm New Password</label>
                                        <Input 
                                            type="password" 
                                            placeholder="Confirm new password" 
                                            className="h-12 bg-background/50 border-border/30 rounded-xl"
                                            required
                                            value={passwordData.confirmPassword}
                                            onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="flex justify-end">
                                <Button type="submit" disabled={isPasswordLoading} className="rounded-xl px-8 h-11 bg-primary hover:bg-primary/90 transition-all font-semibold shadow-lg shadow-primary/10">
                                    {isPasswordLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    <Save className="mr-2 h-4 w-4" />
                                    Secure New Password
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* General Site Settings */}
                <Card className="border-none shadow-sm bg-card/50 backdrop-blur-sm overflow-hidden md:col-span-1">
                    <CardHeader className="border-b border-border/10">
                        <div className="flex items-center gap-2 text-primary mb-1">
                            <Globe className="h-4 w-4" />
                            <CardTitle className="text-xl">Site Settings</CardTitle>
                        </div>
                        <CardDescription>Configure general blog behavior.</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between rounded-xl border border-border/20 p-5 bg-background/20 transition-colors hover:bg-background/30">
                            <div className="space-y-1">
                                <label className="text-sm font-bold uppercase tracking-wider text-primary/80">Maintenance Mode</label>
                                <p className="text-xs text-muted-foreground">
                                    Temporarily disable public access.
                                </p>
                            </div>
                            <div className="flex items-center space-x-2">
                                <input type="checkbox" className="h-5 w-5 rounded-md border-border/40 text-primary focus:ring-primary/20 cursor-pointer shadow-inner" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
