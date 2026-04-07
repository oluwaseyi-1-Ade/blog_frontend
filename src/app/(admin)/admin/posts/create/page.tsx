"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Loader2, Save, Image as ImageIcon } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";

export default function CreatePostPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        status: "draft" as "draft" | "publish",
        tags: ""
    });

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        
        if (!imageFile) {
            toast.error("Please select a cover image for your story.");
            return;
        }

        setIsLoading(true);
        try {
            const data = new FormData();
            data.append("title", formData.title);
            data.append("description", formData.description);
            data.append("status", formData.status);
            data.append("image", imageFile);

            // Process tags
            const processedTags = formData.tags
                .split(',')
                .map(tag => tag.trim())
                .filter(tag => tag !== "");
            data.append("tags", JSON.stringify(processedTags));

            await api.posts.create(data);
            toast.success("Article published successfully!");
            router.push("/admin/posts");
            router.refresh();
        } catch (error) {
            console.error("Error creating post:", error);
            toast.error("Failed to publish article. Please try again.");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="space-y-10 max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center justify-between">
                <Link href="/admin/posts">
                    <Button variant="ghost" className="gap-2 rounded-full hover:bg-muted transition-colors pl-0 pr-4">
                        <ArrowLeft className="h-4 w-4" /> Back to Posts
                    </Button>
                </Link>
                <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                    <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Draft Mode</span>
                </div>
            </div>

            <div className="space-y-2">
                <h1 className="text-4xl md:text-5xl font-bold font-serif tracking-tight text-primary">New Story</h1>
                <p className="text-muted-foreground text-lg">Share your thoughts with the world.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-12 pb-20">
                <div className="space-y-8 bg-card/30 backdrop-blur-md p-8 rounded-[2.5rem] border border-border/40 shadow-sm">
                    <div className="space-y-4">
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Article Title</label>
                        <Input 
                            placeholder="Enter a compelling title..." 
                            className="text-2xl md:text-3xl font-serif h-auto py-4 bg-transparent border-none focus-visible:ring-0 px-0 placeholder:text-muted-foreground/30"
                            required 
                            disabled={isLoading}
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        />
                        <div className="h-px bg-linear-to-r from-primary/20 via-primary/5 to-transparent" />
                    </div>

                    <div className="space-y-4">
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1 flex items-center gap-2">
                            <ImageIcon className="h-3 w-3" /> Cover Image
                        </label>
                        <div className="flex flex-col gap-4">
                            {imagePreview ? (
                                <div className="relative w-full max-h-[300px] rounded-2xl overflow-hidden border border-border/20 group flex justify-center bg-muted/10">
                                    <img src={imagePreview} alt="Preview" className="h-full w-full object-cover max-h-[300px] transition-transform group-hover:scale-105 duration-700" />
                                    <button 
                                        type="button"
                                        onClick={() => { setImageFile(null); setImagePreview(null); }}
                                        className="absolute top-4 right-4 bg-background/80 backdrop-blur-md p-2 rounded-full shadow-lg hover:bg-background transition-colors"
                                    >
                                        <Loader2 className="h-4 w-4 rotate-45" />
                                    </button>
                                </div>
                            ) : (
                                <label className="flex flex-col items-center justify-center w-full h-48 rounded-2xl border-2 border-dashed border-border/40 bg-muted/10 hover:bg-muted/20 transition-all cursor-pointer group">
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                        <ImageIcon className="h-10 w-10 text-muted-foreground/40 mb-3 group-hover:scale-110 transition-transform" />
                                        <p className="text-sm text-muted-foreground font-medium">Click to upload cover image</p>
                                        <p className="text-xs text-muted-foreground/50 mt-1">PNG, JPG or WEBP (MAX. 5MB)</p>
                                    </div>
                                    <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} disabled={isLoading} />
                                </label>
                            )}
                        </div>
                    </div>

                    <div className="space-y-4">
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Tags</label>
                        <Input 
                            placeholder="e.g. faith, wisdom, guidance (separated by commas)" 
                            className="h-12 bg-muted/20 border-border/20 rounded-xl"
                            disabled={isLoading}
                            value={formData.tags}
                            onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                        />
                    </div>

                    <div className="space-y-4">
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Content & Description</label>
                        <textarea
                            className="flex min-h-[350px] w-full rounded-2xl border-none bg-muted/20 px-6 py-6 text-lg ring-offset-background placeholder:text-muted-foreground/30 focus-visible:outline-none focus:bg-background transition-all disabled:cursor-not-allowed disabled:opacity-50 font-sans leading-relaxed"
                            placeholder="Once upon a time..."
                            required
                            disabled={isLoading}
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        />
                    </div>

                    <div className="space-y-4">
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Publication Status</label>
                        <div className="flex gap-4">
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, status: 'draft' })}
                                className={`flex-1 py-4 rounded-2xl border transition-all duration-300 font-medium ${
                                    formData.status === 'draft' 
                                    ? 'bg-secondary/50 border-secondary text-secondary-foreground shadow-inner' 
                                    : 'bg-transparent border-border/40 text-muted-foreground hover:bg-muted/10'
                                }`}
                            >
                                Draft
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, status: 'publish' })}
                                className={`flex-1 py-4 rounded-2xl border transition-all duration-300 font-medium ${
                                    formData.status === 'publish' 
                                    ? 'bg-primary/10 border-primary/50 text-primary shadow-inner' 
                                    : 'bg-transparent border-border/40 text-muted-foreground hover:bg-muted/10'
                                }`}
                            >
                                Publish
                            </button>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between gap-4 pt-6 border-t border-border/20">
                    <p className="text-sm text-muted-foreground italic">Your changes are automatically pre-saved.</p>
                    <div className="flex gap-4">
                        <Button variant="outline" type="button" disabled={isLoading} onClick={() => router.back()} className="rounded-full px-8 h-12">
                            Discard
                        </Button>
                        <Button type="submit" disabled={isLoading} className="rounded-full px-10 h-12 bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 border-none">
                            {isLoading ? (
                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            ) : (
                                <Save className="mr-2 h-5 w-5" />
                            )}
                            Publish Story
                        </Button>
                    </div>
                </div>
            </form>
        </div>
    );
}
