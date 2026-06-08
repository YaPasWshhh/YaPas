import { useState } from "react";
import { useListArticles } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Search } from "lucide-react";

export default function Actualites() {
  const [category, setCategory] = useState<string>("");
  const [search, setSearch] = useState<string>("");

  const { data: articles, isLoading } = useListArticles({ category: category || undefined, search: search || undefined });

  const categories = ["Gaming", "Hardware", "IA", "Windows", "Cybersécurité", "eSport", "Développement", "Smartphones", "Cloud"];

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold mb-4 font-sans text-primary">Actualités</h1>
        
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Rechercher un article..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-card border-border"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button 
              variant={category === "" ? "default" : "outline"}
              onClick={() => setCategory("")}
              size="sm"
            >
              Tous
            </Button>
            {categories.map(c => (
              <Button 
                key={c}
                variant={category === c ? "default" : "outline"}
                onClick={() => setCategory(c)}
                size="sm"
              >
                {c}
              </Button>
            ))}
          </div>
        </div>
      </motion.div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Card key={i} className="animate-pulse">
              <div className="h-48 bg-muted rounded-t-xl" />
              <CardHeader>
                <div className="h-6 bg-muted rounded w-3/4 mb-2" />
                <div className="h-4 bg-muted rounded w-1/4" />
              </CardHeader>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles?.map((article, index) => (
            <motion.div
              key={article.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link href={`/actualites/${article.id}`}>
                <Card className="h-full overflow-hidden hover:border-primary transition-colors cursor-pointer bg-card/50 backdrop-blur">
                  {article.imageUrl && (
                    <div className="h-48 overflow-hidden">
                      <img src={article.imageUrl} alt={article.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                    </div>
                  )}
                  <CardHeader>
                    <div className="flex justify-between items-start mb-2">
                      <Badge variant="secondary">{article.category}</Badge>
                      {article.priority === "urgent" && <Badge variant="destructive">Urgent</Badge>}
                    </div>
                    <CardTitle className="text-xl line-clamp-2">{article.title}</CardTitle>
                    <p className="text-sm text-muted-foreground line-clamp-3 mt-2">{article.summary}</p>
                  </CardHeader>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}