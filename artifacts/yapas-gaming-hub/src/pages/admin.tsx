import { useState } from "react";
import { useGetPlatformStats, useListArticles, useCreateArticle, useDeleteArticle, useGetArticleStats } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { Users, FileText, MessageSquare, ShieldAlert, Trash2, Plus, BarChart } from "lucide-react";
import { toast } from "sonner";
import { queryClient } from "@/lib/queryClient";

export default function Admin() {
  const { data: stats, isLoading: statsLoading } = useGetPlatformStats();
  const { data: articles, isLoading: articlesLoading } = useListArticles();
  const { data: articleStats } = useGetArticleStats();
  
  const createMutation = useCreateArticle();
  const deleteMutation = useDeleteArticle();

  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm({
    defaultValues: {
      title: "",
      summary: "",
      content: "",
      category: "Gaming",
      priority: "standard",
      imageUrl: ""
    }
  });

  const onSubmit = (data: any) => {
    createMutation.mutate({ data }, {
      onSuccess: () => {
        toast.success("Article créé avec succès");
        setIsDialogOpen(false);
        form.reset();
        queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      }
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cet article ?")) {
      deleteMutation.mutate({ id }, {
        onSuccess: () => {
          toast.success("Article supprimé");
          queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
        }
      });
    }
  };

  if (statsLoading) return <div className="p-8 text-center animate-pulse">Chargement de l'administration...</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-8">
          <ShieldAlert className="w-8 h-8 text-destructive" />
          <h1 className="text-4xl font-bold font-sans">Administration</h1>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-card/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Articles</CardTitle>
              <FileText className="w-4 h-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalArticles}</div>
            </CardContent>
          </Card>
          
          <Card className="bg-card/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Utilisateurs</CardTitle>
              <Users className="w-4 h-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalUsers}</div>
            </CardContent>
          </Card>
          
          <Card className="bg-card/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Abonnés VIP/Premium</CardTitle>
              <ShieldAlert className="w-4 h-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Number(stats?.premiumUsers || 0) + Number(stats?.vipUsers || 0)}</div>
            </CardContent>
          </Card>

          <Card className="bg-card/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Commentaires</CardTitle>
              <MessageSquare className="w-4 h-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalComments}</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <Card className="lg:col-span-2 bg-card/50 border-border">
            <CardHeader className="flex flex-row justify-between items-center">
              <CardTitle>Gestion des Articles</CardTitle>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm"><Plus className="w-4 h-4 mr-2"/> Nouvel Article</Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[600px] bg-background">
                  <DialogHeader>
                    <DialogTitle>Créer un article</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <Label>Titre</Label>
                      <Input {...form.register("title")} required />
                    </div>
                    <div className="space-y-2">
                      <Label>Résumé</Label>
                      <Textarea {...form.register("summary")} required />
                    </div>
                    <div className="space-y-2">
                      <Label>Contenu (HTML)</Label>
                      <Textarea {...form.register("content")} className="min-h-[150px]" required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Catégorie</Label>
                        <Select onValueChange={(v) => form.setValue("category", v)} defaultValue={form.getValues("category")}>
                          <SelectTrigger><SelectValue/></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Gaming">Gaming</SelectItem>
                            <SelectItem value="Hardware">Hardware</SelectItem>
                            <SelectItem value="IA">IA</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Priorité</Label>
                        <Select onValueChange={(v) => form.setValue("priority", v)} defaultValue={form.getValues("priority")}>
                          <SelectTrigger><SelectValue/></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="standard">Standard</SelectItem>
                            <SelectItem value="important">Important</SelectItem>
                            <SelectItem value="urgent">Urgent</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Image URL</Label>
                      <Input {...form.register("imageUrl")} />
                    </div>
                    <Button type="submit" className="w-full" disabled={createMutation.isPending}>
                      {createMutation.isPending ? "Création..." : "Créer l'article"}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {articlesLoading ? (
                <div className="text-center py-8 animate-pulse">Chargement des articles...</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Titre</TableHead>
                      <TableHead>Catégorie</TableHead>
                      <TableHead>Vues</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {articles?.slice(0, 10).map((article) => (
                      <TableRow key={article.id}>
                        <TableCell className="font-medium truncate max-w-[200px]">{article.title}</TableCell>
                        <TableCell><Badge variant="outline">{article.category}</Badge></TableCell>
                        <TableCell>{article.viewCount}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(article.id)} disabled={deleteMutation.isPending}>
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><BarChart className="w-5 h-5"/> Répartition</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {articleStats?.byCategory.map((cat, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="text-muted-foreground">{cat.category}</span>
                    <Badge variant="secondary">{cat.count}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

      </motion.div>
    </div>
  );
}