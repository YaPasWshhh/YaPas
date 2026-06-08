import { useParams } from "wouter";
import { useGetGame } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Settings2, Monitor, Globe, Shield } from "lucide-react";

export default function GameDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { data: game, isLoading } = useGetGame(slug || "");

  if (isLoading) return <div className="p-8 text-center">Chargement...</div>;
  if (!game) return <div className="p-8 text-center text-destructive">Jeu introuvable.</div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="relative h-64 md:h-96 rounded-2xl overflow-hidden mb-8 border border-border">
          {game.imageUrl && (
            <img src={game.imageUrl} alt={game.name} className="absolute inset-0 w-full h-full object-cover" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent flex flex-col justify-end p-8">
            <Badge className="w-fit mb-4">{game.genre}</Badge>
            <h1 className="text-4xl md:text-6xl font-bold font-sans text-foreground drop-shadow-lg">{game.name}</h1>
          </div>
        </div>

        {game.description && (
          <p className="text-lg text-muted-foreground mb-8 max-w-3xl">{game.description}</p>
        )}
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="h-full border-border bg-card/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-primary">
                <Settings2 className="w-5 h-5" /> Réglages Compétitifs (FPS Max)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {game.competitiveSettings ? (
                <div className="space-y-3">
                  {Object.entries(game.competitiveSettings).map(([k, v]) => (
                    <div key={k} className="flex justify-between items-center border-b border-border/50 pb-2">
                      <span className="text-muted-foreground capitalize">{k.replace(/_/g, ' ')}</span>
                      <span className="font-semibold">{String(v)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground italic">Non disponible.</p>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="h-full border-border bg-card/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-primary">
                <Monitor className="w-5 h-5" /> Réglages Qualité (Graphismes)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {game.qualitySettings ? (
                <div className="space-y-3">
                  {Object.entries(game.qualitySettings).map(([k, v]) => (
                    <div key={k} className="flex justify-between items-center border-b border-border/50 pb-2">
                      <span className="text-muted-foreground capitalize">{k.replace(/_/g, ' ')}</span>
                      <span className="font-semibold">{String(v)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground italic">Non disponible.</p>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="h-full border-border bg-card/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-primary">
                <Shield className="w-5 h-5" /> Optimisations Windows
              </CardTitle>
            </CardHeader>
            <CardContent>
              {game.windowsOptimizations?.length ? (
                <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
                  {game.windowsOptimizations.map((opt, i) => (
                    <li key={i}>{opt}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground italic">Aucune recommandation spécifique.</p>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="h-full border-border bg-card/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-primary">
                <Globe className="w-5 h-5" /> Optimisations Réseau
              </CardTitle>
            </CardHeader>
            <CardContent>
              {game.networkOptimizations?.length ? (
                <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
                  {game.networkOptimizations.map((opt, i) => (
                    <li key={i}>{opt}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground italic">Aucune recommandation spécifique.</p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}