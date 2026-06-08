import { useState } from "react";
import { useParams } from "wouter";
import { useGetArticle, useLikeArticle, useListComments, useCreateComment } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { motion } from "framer-motion";
import { Heart, Calendar, User, Eye, MessageSquare } from "lucide-react";
import { format } from "date-fns";
import { useAuth, SignInButton } from "@clerk/react";
import { toast } from "sonner";
import { queryClient } from "@/lib/queryClient";

export default function ArticleDetail() {
  const { id } = useParams<{ id: string }>();
  const { isSignedIn } = useAuth();
  const articleId = Number(id);
  
  const { data: article, isLoading: articleLoading } = useGetArticle(articleId);
  const { data: comments, isLoading: commentsLoading } = useListComments(articleId);
  
  const likeMutation = useLikeArticle();
  const commentMutation = useCreateComment();

  const [commentContent, setCommentContent] = useState("");

  const handleLike = () => {
    likeMutation.mutate({ id: articleId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: [`/api/articles/${articleId}`] });
      }
    });
  };

  const handleComment = () => {
    if (!commentContent.trim()) return;
    commentMutation.mutate({ id: articleId, data: { content: commentContent } }, {
      onSuccess: () => {
        setCommentContent("");
        toast.success("Commentaire publié");
        queryClient.invalidateQueries({ queryKey: [`/api/articles/${articleId}/comments`] });
      }
    });
  };

  if (articleLoading) return <div className="container mx-auto p-8 animate-pulse"><div className="h-8 bg-muted w-1/3 mb-4 rounded"></div><div className="h-96 bg-muted rounded-xl mb-4"></div></div>;
  if (!article) return <div className="container mx-auto p-8">Article non trouvé</div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex gap-2 mb-4">
          <Badge variant="outline" className="border-primary text-primary">{article.category}</Badge>
          {article.isPremium && <Badge variant="secondary" className="bg-amber-500/20 text-amber-500 border-amber-500/50">Premium</Badge>}
          {article.priority === 'urgent' && <Badge variant="destructive">Breaking</Badge>}
        </div>
        
        <h1 className="text-4xl md:text-5xl font-bold mb-6 text-foreground leading-tight font-sans drop-shadow-sm">{article.title}</h1>
        
        <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground mb-8 bg-muted/20 p-4 rounded-lg border border-border/50">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-primary" />
            <span className="font-semibold text-foreground/80">{article.authorName || "Rédaction Yapas"}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-primary" />
            {format(new Date(article.createdAt), "dd/MM/yyyy")}
          </div>
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-primary" />
            {article.viewCount} vues
          </div>
        </div>

        {article.imageUrl && (
          <div className="w-full h-[300px] md:h-[450px] rounded-2xl overflow-hidden mb-12 border border-border shadow-[0_0_40px_-15px_rgba(124,58,237,0.3)]">
            <img src={article.imageUrl} alt={article.title} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="prose prose-invert prose-lg max-w-none mb-12" dangerouslySetInnerHTML={{ __html: article.content || article.summary }} />

        <div className="flex items-center gap-4 border-t border-border pt-6 mb-12">
          <Button 
            variant="outline" 
            size="lg"
            onClick={handleLike}
            disabled={likeMutation.isPending}
            className="group border-primary/30 hover:border-primary hover:bg-primary/10"
          >
            <Heart className="mr-2 h-5 w-5 group-hover:text-red-500 transition-colors" />
            {article.likeCount} J'aime
          </Button>
        </div>

        {/* Commentaires */}
        <div className="border-t border-border pt-12">
          <h3 className="text-2xl font-bold mb-8 flex items-center gap-3 font-sans">
            <MessageSquare className="w-6 h-6 text-primary" /> Commentaires ({comments?.length || 0})
          </h3>

          {isSignedIn ? (
            <div className="mb-10 flex gap-4">
              <div className="flex-1 space-y-4">
                <Textarea 
                  placeholder="Partagez votre avis..." 
                  value={commentContent}
                  onChange={(e) => setCommentContent(e.target.value)}
                  className="bg-card/50 border-border min-h-[100px]"
                />
                <Button onClick={handleComment} disabled={commentMutation.isPending || !commentContent.trim()}>
                  {commentMutation.isPending ? "Publication..." : "Publier"}
                </Button>
              </div>
            </div>
          ) : (
            <div className="mb-10 p-6 bg-muted/20 border border-border rounded-xl text-center">
              <p className="text-muted-foreground mb-4">Vous devez être connecté pour participer à la discussion.</p>
              <SignInButton mode="modal">
                <Button variant="default">Se connecter</Button>
              </SignInButton>
            </div>
          )}

          <div className="space-y-6">
            {commentsLoading ? (
              <div className="animate-pulse space-y-4">
                {[1,2].map(i => <div key={i} className="h-24 bg-muted/50 rounded-xl" />)}
              </div>
            ) : comments?.map(comment => (
              <div key={comment.id} className="flex gap-4 p-4 bg-card/30 rounded-xl border border-border/50">
                <Avatar className="h-10 w-10 border border-border">
                  <AvatarImage src={comment.authorAvatar || undefined} />
                  <AvatarFallback>{comment.authorName.substring(0,2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold">{comment.authorName}</span>
                    {comment.authorRole === 'admin' && <Badge variant="destructive" className="h-5 text-[10px]">ADMIN</Badge>}
                    <span className="text-xs text-muted-foreground ml-2">{format(new Date(comment.createdAt), "dd/MM/yyyy HH:mm")}</span>
                  </div>
                  <p className="text-foreground/90">{comment.content}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </motion.div>
    </div>
  );
}