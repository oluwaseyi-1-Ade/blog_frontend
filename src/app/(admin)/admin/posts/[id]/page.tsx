"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import { 
    ChevronLeft, 
    Calendar, 
    Clock, 
    Tag, 
    PenSquare, 
    Trash2, 
    ArrowLeft, 
    ExternalLink,
    Loader2,
    AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api";
import { BlogPost } from "@/types";
import { toast } from "sonner";

interface PageProps {
    params: Promise<{ id: string }>;
}

export default function AdminPostViewPage({ params }: PageProps) {
    const resolvedParams = use(params);
    const id = resolvedParams.id;
    const router = useRouter();
    const [post, setPost] = useState<BlogPost | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        const fetchPost = async () => {
            try {
                const data = await api.posts.getById(id);
                setPost(data);
            } catch (error) {
                console.error("Error fetching post:", error);
                toast.error("Failed to load post");
            } finally {
                setIsLoading(false);
            }
        };

        fetchPost();
    }, [id]);

    const handleDelete = async () => {
        if (!confirm("Are you sure you want to delete this post? This action cannot be undone.")) return;
        
        setIsDeleting(true);
        try {
            await api.posts.delete(id);
            toast.success("Post deleted successfully");
            router.push("/admin/posts");
        } catch (error) {
            console.error("Error deleting post:", error);
            toast.error("Failed to delete post");
        } finally {
            setIsDeleting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-muted-foreground animate-pulse text-lg">Brewing your story...</p>
            </div>
        );
    }

    if (!post) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center">
                <div className="p-4 rounded-full bg-destructive/10 text-destructive">
                    <AlertCircle className="h-12 w-12" />
                </div>
                <div className="space-y-2">
                    <h2 className="text-2xl font-bold font-serif">Post Not Found</h2>
                    <p className="text-muted-foreground max-w-xs">The story you're looking for seems to have vanished into the digital void.</p>
                </div>
                <Link href="/admin/posts">
                    <Button variant="outline" className="rounded-xl">
                        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Library
                    </Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <Link href="/admin/posts">
                    <Button variant="ghost" className="rounded-xl group pl-2">
                        <ChevronLeft className="mr-1 h-4 w-4 transition-transform group-hover:-translate-x-1" />
                        Back to Posts
                    </Button>
                </Link>

                <div className="flex items-center gap-3">
                    <Link href={`/admin/posts/${post._id}/edit`}>
                        <Button className="rounded-xl gap-2 shadow-lg shadow-primary/10 transition-all active:scale-95">
                            <PenSquare className="h-4 w-4" /> Edit Post
                        </Button>
                    </Link>
                    <Button 
                        variant="outline" 
                        className="rounded-xl gap-2 text-destructive bg-destructive/10 hover:bg-destructive/20 border-none transition-all active:scale-95"
                        onClick={handleDelete}
                        disabled={isDeleting}
                    >
                        {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                        Delete
                    </Button>
                    <Link href={`/blog/${post._id}`} target="_blank">
                        <Button variant="outline" size="icon" className="rounded-xl hover:bg-primary hover:text-white transition-colors">
                            <ExternalLink className="h-4 w-4" />
                        </Button>
                    </Link>
                </div>
            </div>

            <div className="rounded-4xl border border-border/40 bg-card/30 backdrop-blur-md overflow-hidden shadow-sm">
                {/* Featured Image */}
                {post.image && (
                    <div className="relative w-full max-h-[400px] overflow-hidden flex justify-center bg-muted/20">
                        <img 
                            src={post.image} 
                            alt={post.title}
                            className="object-cover w-full h-full max-h-[400px]"
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-background/60 to-transparent pointer-events-none" />
                        <Badge 
                            variant={post.status === 'publish' ? 'default' : 'secondary'}
                            className={`absolute bottom-6 right-6 rounded-full px-4 py-1.5 text-sm font-semibold shadow-xl backdrop-blur-md ${post.status === 'publish' ? 'bg-green-500/90 hover:bg-green-500/90' : 'bg-orange-500/90 hover:bg-orange-500/90 text-white'}`}
                        >
                            {post.status === 'publish' ? 'Live on Site' : 'Draft Mode'}
                        </Badge>
                    </div>
                )}

                <CardHeader className="space-y-6 p-8 md:p-12">
                    <div className="space-y-4">
                        <CardTitle className="text-4xl md:text-5xl font-bold font-serif leading-tight tracking-tight text-primary">
                            {post.title}
                        </CardTitle>
                        
                        <div className="flex flex-wrap items-center gap-6 text-muted-foreground">
                            <div className="flex items-center gap-2 bg-muted/30 px-3 py-1.5 rounded-full text-xs font-medium">
                                <Calendar className="h-3.5 w-3.5" />
                                Created at: {format(new Date(post.createdAt), "MMMM d, yyyy HH:mm")}
                            </div>
                            <div className="flex items-center gap-2 bg-muted/30 px-3 py-1.5 rounded-full text-xs font-medium">
                                <Clock className="h-3.5 w-3.5" />
                                Last updated: {format(new Date(post.updatedAt), "MMMM d, yyyy HH:mm")}
                            </div>
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="p-8 md:p-12 pt-0 space-y-10">
                    <div className="prose prose-lg dark:prose-invert max-w-none">
                        <p className="text-xl text-muted-foreground leading-relaxed font-light italic border-l-4 border-primary/20 pl-6 mb-10">
                            {post.description}
                        </p>
                        
                        <div className="text-foreground/90 leading-relaxed space-y-4">
                            {/* In a real app with Rich Text, we'd use dangerouslySetInnerHTML or a renderer */}
                            {post.description} {/* Using description as a placeholder for content if content field is missing */}
                            <p>This is a preview of your post content. The admin view allows you to verify the layout and appearance before sharing it with your readers.</p>
                        </div>
                    </div>

                    <div className="pt-10 border-t flex flex-wrap gap-2">
                        {post.tags && post.tags.length > 0 ? (
                            post.tags.map((tag, index) => (
                                <Badge key={index} variant="outline" className="rounded-full px-4 py-1 border-primary/20 text-primary capitalize">
                                    {tag}
                                </Badge>
                            ))
                        ) : (
                            <span className="text-sm text-muted-foreground italic">No tags assigned</span>
                        )}
                    </div>
                </CardContent>
            </div>
        </div>
    );
}
