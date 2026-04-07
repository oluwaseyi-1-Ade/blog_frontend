"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api";
import { LogIn, Loader2, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await api.admin.login({ email, password });

      if (response && response.data) {
        const userData = response.data;
        // Store the user object from the data property
        localStorage.setItem("admin_user", JSON.stringify(userData));

        if (userData.role === "badmin") {
          router.push("/admin");
          router.refresh();
        } else {
          setError("Unauthorized.");
        }
      } else {
        setError("Invalid response from server.");
      }
    } catch (err: any) {
      console.error("Login error:", err);
      setError(
        err.response?.data?.message ||
        err.message ||
        "Failed to login. Please check your credentials."
      );
    } finally {
      setIsLoading(false);
    }
  };
  //on the post page i want you to make an update

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4 sm:p-6 lg:p-8">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.1),rgba(255,255,255,0))]" />

      <Card className="w-full max-w-md border-none shadow-2xl bg-card/50 backdrop-blur-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-primary/50 via-primary to-primary/50" />

        <CardHeader className="space-y-1 pb-8 pt-8">
          <div className="flex justify-center mb-4">
            <div className="p-3 rounded-2xl bg-primary/10 text-primary">
              <LogIn className="h-8 w-8" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold text-center tracking-tight font-serif">
            Admin Access
          </CardTitle>
          <CardDescription className="text-center text-muted-foreground text-base">
            Enter your credentials to manage your blog
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleLogin}>
          <CardContent className="space-y-4 px-6 md:px-8">
            {error && (
              <div className="p-4 rounded-lg bg-destructive/10 text-destructive text-sm flex items-start gap-3 border border-destructive/20 animate-in fade-in slide-in-from-top-2 duration-300">
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium ml-1">
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-background/50 border-muted-foreground/20 focus:border-primary/50 transition-all duration-200 h-11"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between ml-1">
                <Label htmlFor="password">Password</Label>
              </div>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-background/50 border-muted-foreground/20 focus:border-primary/50 transition-all duration-200 h-11"
                disabled={isLoading}
              />
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-4 pt-6 pb-8 px-6 md:px-8">
            <Button
              type="submit"
              className="w-full h-12 text-base font-semibold transition-all duration-200 hover:shadow-lg hover:shadow-primary/20 active:scale-[0.98]"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Authenticating...
                </>
              ) : (
                "Sign In to Dashboard"
              )}
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              Protected by military-grade encryption.
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
