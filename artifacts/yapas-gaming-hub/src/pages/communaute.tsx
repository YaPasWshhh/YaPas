import { useGetLeaderboard } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { motion } from "framer-motion";
import { Trophy, Star } from "lucide-react";

export default function Communaute() {
  const { data: leaderboard, isLoading } = useGetLeaderboard();

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12 text-center">
        <h1 className="text-4xl font-bold mb-4 font-sans text-primary flex items-center justify-center gap-3">
          <Trophy className="w-8 h-8" /> Leaderboard
        </h1>
        <p className="text-muted-foreground">Les membres les plus actifs et respectés de la communauté Yapas.</p>
      </motion.div>

      <Card className="bg-card/50 backdrop-blur border-border">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center animate-pulse">Chargement des légendes...</div>
          ) : leaderboard?.length ? (
            <div className="divide-y divide-border">
              {leaderboard.map((user, index) => (
                <motion.div 
                  key={user.id} 
                  initial={{ opacity: 0, x: -20 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  transition={{ delay: index * 0.05 }}
                  className={`flex items-center gap-4 p-4 hover:bg-muted/20 transition-colors ${index < 3 ? 'bg-muted/10' : ''}`}
                >
                  <div className={`w-8 text-center font-bold text-lg ${
                    index === 0 ? 'text-yellow-500' : 
                    index === 1 ? 'text-gray-400' : 
                    index === 2 ? 'text-amber-700' : 'text-muted-foreground'
                  }`}>
                    #{index + 1}
                  </div>
                  
                  <Avatar className="h-12 w-12 border-2 border-primary/20">
                    <AvatarImage src={user.avatarUrl || undefined} />
                    <AvatarFallback>{user.username.substring(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-lg truncate">{user.username}</span>
                      {user.tier !== 'free' && (
                        <Badge variant="secondary" className="bg-primary/20 text-primary text-[10px] h-5">
                          {user.tier.toUpperCase()}
                        </Badge>
                      )}
                    </div>
                    <div className="text-sm text-muted-foreground flex items-center gap-1">
                      Niveau {user.level} 
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="flex items-center gap-1 font-bold text-primary bg-primary/10 px-3 py-1 rounded-full">
                      <Star className="w-4 h-4 fill-primary" /> {user.reputation}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-muted-foreground">Aucun utilisateur trouvé.</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}