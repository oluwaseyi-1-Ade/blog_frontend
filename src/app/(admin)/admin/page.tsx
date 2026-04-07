"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import Link from "next/link";
import { FileText, Users, PenSquare, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { BlogPost } from "@/types";

export default function AdminDashboard() {
    const [posts, setPosts] = useState<BlogPost[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchPosts = async () => {
            try {
                const data = await api.posts.getAll();
                setPosts(data);
            } catch (error) {
                console.error("Failed to fetch dashboard posts:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchPosts();
    }, []);

    const totalPosts = posts.length;
    const publishedPosts = posts.filter((p: any) => p.status === "publish").length;
    const draftPosts = posts.filter((p: any) => p.status !== "publish").length;

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary/40" />
                <p className="text-muted-foreground animate-pulse">Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold font-serif tracking-tight">Dashboard</h1>
                <Link href="/admin/posts/create">
                    <Button className="gap-2 rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all active:scale-95">
                        <PenSquare className="h-4 w-4" /> Create Post
                    </Button>
                </Link>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card className="border-none shadow-sm bg-card/50 backdrop-blur-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Posts</CardTitle>
                        <FileText className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalPosts}</div>
                        <p className="text-xs text-muted-foreground">
                            Live from the database
                        </p>
                    </CardContent>
                </Card>
                <Card className="border-none shadow-sm bg-card/50 backdrop-blur-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Published</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{publishedPosts}</div>
                        <p className="text-xs text-muted-foreground">
                            Visible to the public
                        </p>
                    </CardContent>
                </Card>
                <Card className="border-none shadow-sm bg-card/50 backdrop-blur-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Drafts</CardTitle>
                        <FileText className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{draftPosts}</div>
                        <p className="text-xs text-muted-foreground">
                            Work in progress
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-4">
                <h2 className="text-xl font-semibold">Recent Activity</h2>
                <Card className="border-border/40 bg-card/30 backdrop-blur-md overflow-hidden">
                    <CardContent className="p-0">
                        <div className="divide-y divide-border/30">
                            {posts.length > 0 ? (
                                posts.slice(0, 5).map((post: any) => (
                                    <div key={post._id || post.id} className="flex items-center justify-between p-4 px-6 hover:bg-muted/10 transition-colors group">
                                        <div className="flex items-center gap-4">
                                            <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center overflow-hidden border border-border/20 group-hover:scale-105 transition-transform">
                                                {post.image ? (
                                                    <img src={post.image} alt="" className="h-full w-full object-cover" />
                                                ) : (
                                                    <FileText className="h-5 w-5 text-muted-foreground/50" />
                                                )}
                                            </div>
                                            <div className="space-y-1">
                                                <p className="font-medium leading-none line-clamp-1">{post.title}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    {post.createdAt ? format(new Date(post.createdAt), "MMM d, yyyy HH:mm") : 'No date'}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${post.status === 'publish' ? 'bg-green-100 text-green-700' : 'bg-secondary/50 text-secondary-foreground'}`}>
                                                {post.status === 'publish' ? 'Published' : 'Draft'}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="p-8 text-center text-muted-foreground font-serif italic bg-muted/5">
                                    No activity found. Start by creating a post!
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
