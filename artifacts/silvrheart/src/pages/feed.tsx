import { useState } from "react";
import { useListPosts, useCreatePost, useLikePost } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, MessageSquare, Share2, Image as ImageIcon, X } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link } from "wouter";

const TABS = [
  { key: "all", label: "All" },
  { key: "fashion", label: "Fashion" },
  { key: "cooks", label: "Cooks" },
  { key: "city", label: "City Life" },
  { key: "lifestyle", label: "Lifestyle" },
];

const FASHION_IMAGES = [
  "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&h=400&fit=crop",
  "https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=600&h=400&fit=crop",
  "https://images.unsplash.com/photo-1596783074918-c84cb06531ca?w=600&h=400&fit=crop",
];

const COOK_IMAGES = [
  "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&h=400&fit=crop",
  "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&h=400&fit=crop",
  "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600&h=400&fit=crop",
];

function categoryOf(post: { content: string; imageUrl?: string | null }): string {
  const text = (post.content + " " + (post.imageUrl ?? "")).toLowerCase();
  if (text.includes("fashion") || text.includes("outfit") || text.includes("style") || text.includes("ankara") || text.includes("kente") || text.includes("drip")) return "fashion";
  if (text.includes("cook") || text.includes("food") || text.includes("recipe") || text.includes("jollof") || text.includes("ugali") || text.includes("chef") || text.includes("eat")) return "cooks";
  if (text.includes("nairobi") || text.includes("lagos") || text.includes("accra") || text.includes("kampala") || text.includes("city") || text.includes("downtown")) return "city";
  return "lifestyle";
}

export default function Feed() {
  const currentProfileId = 1;
  const { data: posts, refetch } = useListPosts();
  const createPost = useCreatePost();
  const likePost = useLikePost();

  const [activeTab, setActiveTab] = useState("all");
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [showImageInput, setShowImageInput] = useState(false);
  const [category, setCategory] = useState("lifestyle");

  const QUICK_IMAGES: Record<string, string[]> = { fashion: FASHION_IMAGES, cooks: COOK_IMAGES };

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    const taggedContent = category !== "lifestyle" ? `[${category}] ${content}` : content;
    createPost.mutate(
      { data: { profileId: currentProfileId, content: taggedContent, imageUrl: imageUrl || undefined } },
      {
        onSuccess: () => {
          setContent("");
          setImageUrl("");
          setShowImageInput(false);
          setCategory("lifestyle");
          refetch();
        },
      }
    );
  };

  const filtered = (posts ?? []).filter(p =>
    activeTab === "all" ? true : categoryOf({ content: p.content, imageUrl: p.imageUrl }) === activeTab
  );

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto w-full space-y-5 pb-24">
      <h1 className="text-3xl font-display font-bold text-foreground">Community Feed</h1>

      {/* Category Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
              activeTab === tab.key
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Post Creator */}
      <Card className="p-4 bg-card border-border shadow-sm rounded-2xl">
        <form onSubmit={handlePost} className="flex flex-col gap-3">
          <div className="flex gap-3 items-start">
            <Avatar className="w-10 h-10 border border-border flex-shrink-0">
              <AvatarFallback>ME</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder="What's your vibe today?"
                rows={2}
                className="w-full resize-none rounded-xl bg-muted/50 border-0 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
          </div>

          {/* Category quick pick */}
          <div className="flex gap-2 flex-wrap pl-13">
            {["lifestyle", "fashion", "cooks", "city"].map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                  category === cat ? "bg-primary/15 text-primary border border-primary/30" : "bg-muted text-muted-foreground"
                }`}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>

          {/* Image section */}
          {showImageInput && (
            <div className="flex flex-col gap-2 border border-border rounded-xl p-3 bg-muted/30">
              <div className="flex items-center gap-2">
                <input
                  type="url"
                  value={imageUrl}
                  onChange={e => setImageUrl(e.target.value)}
                  placeholder="Paste image URL..."
                  className="flex-1 bg-transparent border-0 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
                <button type="button" onClick={() => { setShowImageInput(false); setImageUrl(""); }}>
                  <X size={16} className="text-muted-foreground" />
                </button>
              </div>
              {/* Quick image picks */}
              {QUICK_IMAGES[category] && (
                <div className="flex gap-2 overflow-x-auto">
                  {QUICK_IMAGES[category].map(url => (
                    <img
                      key={url}
                      src={url}
                      alt="quick"
                      onClick={() => setImageUrl(url)}
                      className={`w-20 h-14 object-cover rounded-lg cursor-pointer flex-shrink-0 border-2 transition-all ${imageUrl === url ? "border-primary" : "border-transparent hover:border-border"}`}
                    />
                  ))}
                </div>
              )}
              {imageUrl && (
                <img src={imageUrl} alt="preview" className="w-full h-40 object-cover rounded-xl" onError={e => (e.currentTarget.style.display = "none")} />
              )}
            </div>
          )}

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowImageInput(v => !v)}
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              <ImageIcon size={18} />
              <span>Photo</span>
            </button>
            <Button
              type="submit"
              className="rounded-full px-6 bg-primary text-primary-foreground shadow-md shadow-primary/20 text-sm"
              disabled={!content.trim() || createPost.isPending}
            >
              Post
            </Button>
          </div>
        </form>
      </Card>

      {/* Posts */}
      <div className="space-y-5">
        {filtered.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            No {activeTab === "all" ? "" : activeTab + " "}posts yet. Be the first to share!
          </div>
        )}
        {filtered.map(post => (
          <Card key={post.id} className="overflow-hidden bg-card border-border shadow-sm rounded-3xl">
            <div className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <Link href={`/profile/${post.profile.id}`}>
                  <Avatar className="w-10 h-10 cursor-pointer border border-border">
                    <AvatarImage src={post.profile.photoUrl || undefined} />
                    <AvatarFallback>{post.profile.name[0]}</AvatarFallback>
                  </Avatar>
                </Link>
                <div className="flex-1 min-w-0">
                  <Link href={`/profile/${post.profile.id}`}>
                    <div className="font-bold text-foreground hover:underline cursor-pointer">{post.profile.name}</div>
                  </Link>
                  <div className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })} · {post.profile.city}
                  </div>
                </div>
                {categoryOf({ content: post.content, imageUrl: post.imageUrl }) !== "lifestyle" && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-semibold capitalize">
                    {categoryOf({ content: post.content, imageUrl: post.imageUrl })}
                  </span>
                )}
              </div>

              <p className="text-foreground/90 whitespace-pre-wrap mb-3 text-[15px] leading-relaxed">
                {post.content.replace(/^\[(fashion|cooks|city|lifestyle)\]\s*/i, "")}
              </p>

              {post.imageUrl && (
                <div className="rounded-2xl overflow-hidden mb-3 -mx-1">
                  <img src={post.imageUrl} alt="Post" className="w-full h-auto object-cover max-h-96" />
                </div>
              )}

              <div className="flex items-center gap-6 pt-2 border-t border-border/50">
                <button
                  onClick={() => likePost.mutate({ id: post.id, data: { profileId: currentProfileId } }, { onSuccess: () => refetch() })}
                  className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors group"
                >
                  <div className="p-2 rounded-full group-hover:bg-primary/10 transition-colors">
                    <Heart size={20} />
                  </div>
                  <span className="font-medium text-sm">{post.likesCount}</span>
                </button>
                <button className="flex items-center gap-2 text-muted-foreground hover:text-secondary transition-colors group">
                  <div className="p-2 rounded-full group-hover:bg-secondary/10 transition-colors">
                    <MessageSquare size={20} />
                  </div>
                  <span className="font-medium text-sm">Reply</span>
                </button>
                <button className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors group ml-auto">
                  <div className="p-2 rounded-full group-hover:bg-muted transition-colors">
                    <Share2 size={20} />
                  </div>
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
