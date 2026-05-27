import { useState } from "react";
import { useListPosts, useCreatePost, useLikePost } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, MessageSquare, Share2, Plus } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link } from "wouter";

export default function Feed() {
  const currentProfileId = 1;
  const { data: posts, refetch } = useListPosts();
  const createPost = useCreatePost();
  const likePost = useLikePost();
  
  const [newPostContent, setNewPostContent] = useState("");

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    createPost.mutate(
      { data: { profileId: currentProfileId, content: newPostContent } },
      {
        onSuccess: () => {
          setNewPostContent("");
          refetch();
        }
      }
    );
  };

  const handleLike = (postId: number) => {
    likePost.mutate(
      { id: postId, data: { profileId: currentProfileId } },
      { onSuccess: () => refetch() }
    );
  };

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto w-full space-y-6 pb-24">
      <h1 className="text-3xl font-display font-bold text-foreground">Community Feed</h1>

      <Card className="p-4 bg-card border-border shadow-sm rounded-2xl">
        <form onSubmit={handlePost} className="flex flex-col gap-3">
          <div className="flex gap-3">
            <Avatar className="w-10 h-10 border border-border">
              <AvatarFallback>ME</AvatarFallback>
            </Avatar>
            <Input
              value={newPostContent}
              onChange={(e) => setNewPostContent(e.target.value)}
              placeholder="What's your vibe today?"
              className="rounded-full bg-muted/50 border-0 h-10"
            />
          </div>
          <div className="flex justify-end">
            <Button 
              type="submit" 
              className="rounded-full px-6 bg-primary text-primary-foreground shadow-md shadow-primary/20"
              disabled={!newPostContent.trim() || createPost.isPending}
            >
              Post
            </Button>
          </div>
        </form>
      </Card>

      <div className="space-y-6">
        {posts?.map((post) => (
          <Card key={post.id} className="overflow-hidden bg-card border-border shadow-sm rounded-3xl">
            <div className="p-4">
              <div className="flex items-center gap-3 mb-4">
                <Link href={`/profile/${post.profile.id}`}>
                  <Avatar className="w-10 h-10 cursor-pointer border border-border">
                    <AvatarImage src={post.profile.photoUrl || undefined} />
                    <AvatarFallback>{post.profile.name[0]}</AvatarFallback>
                  </Avatar>
                </Link>
                <div className="flex-1">
                  <Link href={`/profile/${post.profile.id}`}>
                    <div className="font-bold text-foreground hover:underline cursor-pointer">{post.profile.name}</div>
                  </Link>
                  <div className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })} • {post.profile.city}
                  </div>
                </div>
              </div>
              
              <p className="text-foreground/90 whitespace-pre-wrap mb-4 text-[15px] leading-relaxed">
                {post.content}
              </p>
              
              {post.imageUrl && (
                <div className="rounded-2xl overflow-hidden mb-4 -mx-1">
                  <img src={post.imageUrl} alt="Post content" className="w-full h-auto object-cover" />
                </div>
              )}
              
              <div className="flex items-center gap-6 pt-2 border-t border-border/50">
                <button 
                  onClick={() => handleLike(post.id)}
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
