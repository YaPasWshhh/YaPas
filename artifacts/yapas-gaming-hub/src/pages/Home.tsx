import { Navbar } from "@/components/layout/Navbar";
import { Link } from "wouter";
import { useGetBreakingNews, useGetFeaturedArticles, useListHardware, useGetLeaderboard } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { ArrowRight, Activity, Cpu, Users } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

function BreakingNews() {
  const { data: news } = useGetBreakingNews();
  if (!news?.length) return null;
  
  return (
    <div className="bg-destructive/10 border-b border-destructive/20 text-destructive text-sm py-2 overflow-hidden whitespace-nowrap">
      <div className="animate-[marquee_20s_linear_infinite] inline-block">
        <span className="font-bold mr-2 uppercase tracking-wider">Breaking News :</span>
        {news.map((n, i) => (
          <span key={n.id} className="mr-8">
            <Link href={`/actualites/${n.id}`} className="hover:underline">{n.title}</Link>
            {i < news.length - 1 && <span className="mx-4 text-destructive/50">•</span>}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const { data: featured, isLoading: isFeaturedLoading } = useGetFeaturedArticles();
  const { data: hardware, isLoading: isHardwareLoading } = useListHardware({ limit: 4 });
  const { data: leaderboard, isLoading: isLeaderboardLoading } = useGetLeaderboard();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <BreakingNews />
      
      <section className="relative pt-32 pb-40 overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070')] bg-cover bg-center opacity-10 mix-blend-luminosity"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-background/0 via-background/80 to-background"></div>
        
        <div className="container relative mx-auto px-4 text-center max-w-5xl">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <Badge variant="outline" className="border-primary/50 text-primary mb-6 bg-primary/10 backdrop-blur">V2.0 ONLINE</Badge>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-6 font-sans drop-shadow-lg">
              La référence francophone <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500">gaming</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-10 max-w-3xl mx-auto font-mono">
              Performances extrêmes. Actualités pointues. Communauté d'élite.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link href="/actualites">
                <span className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-bold tracking-widest uppercase ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-14 px-8 shadow-[0_0_30px_-5px_rgba(124,58,237,0.5)]">
                  Explorer
                </span>
              </Link>
              <Link href="/outils/simulateur-fps">
                <span className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-bold tracking-widest uppercase ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background/50 backdrop-blur hover:bg-accent hover:text-accent-foreground h-14 px-8">
                  <Activity className="w-4 h-4 mr-2" /> Simuler FPS
                </span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="container mx-auto px-4 pb-24 space-y-32">
        
        {/* Featured Articles */}
        <section>
          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className="text-3xl font-bold tracking-tight mb-2">À la Une</h2>
              <p className="text-muted-foreground">Les dossiers et tests du moment.</p>
            </div>
            <Link href="/actualites" className="text-primary hover:underline hidden sm:flex items-center text-sm font-bold uppercase tracking-wider">
              Tout voir <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isFeaturedLoading ? (
              [1,2,3].map(i => <Card key={i} className="h-80 animate-pulse bg-muted/50 border-0" />)
            ) : featured?.slice(0,3).map((article, i) => (
              <motion.div key={article.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                <Link href={`/actualites/${article.id}`}>
                  <Card className="h-full overflow-hidden hover:border-primary transition-colors cursor-pointer bg-card/40 backdrop-blur border-border/50 group">
                    {article.imageUrl && (
                      <div className="h-48 overflow-hidden relative">
                        <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent z-10 opacity-60"></div>
                        <img src={article.imageUrl} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                        <Badge className="absolute top-4 left-4 z-20" variant="secondary">{article.category}</Badge>
                      </div>
                    )}
                    <CardHeader className={`${article.imageUrl ? '-mt-8 relative z-20' : ''}`}>
                      <CardTitle className="text-xl line-clamp-2 leading-tight group-hover:text-primary transition-colors">{article.title}</CardTitle>
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-2">{article.summary}</p>
                    </CardHeader>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Trending Hardware */}
        <section>
          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className="text-3xl font-bold tracking-tight flex items-center gap-3"><Cpu className="text-primary"/> Trending Hardware</h2>
            </div>
            <Link href="/hardware" className="text-primary hover:underline hidden sm:flex items-center text-sm font-bold uppercase tracking-wider">
              Base de données <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {isHardwareLoading ? null : hardware?.map((item, i) => (
              <motion.div key={item.id} initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}>
                <Card className="bg-card/30 border-border/40 hover:bg-card/60 transition-colors">
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="w-16 h-16 bg-black/40 rounded flex items-center justify-center p-2 shrink-0">
                      {item.imageUrl ? <img src={item.imageUrl} alt="" className="max-h-full" /> : <Cpu className="w-8 h-8 text-muted-foreground" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-muted-foreground mb-1">{item.brand}</div>
                      <div className="font-bold truncate">{item.name}</div>
                      <div className="text-sm text-primary font-mono mt-1">Score: {item.score}</div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Leaderboard Teaser */}
        <section>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold tracking-tight mb-4 flex items-center gap-3"><Users className="text-blue-500"/> L'Élite Yapas</h2>
              <p className="text-lg text-muted-foreground mb-8">
                Rejoignez une communauté de passionnés. Participez aux discussions, partagez vos configurations et grimpez dans le classement pour débloquer des avantages exclusifs.
              </p>
              <Link href="/communaute">
                <Button variant="outline" size="lg" className="border-blue-500/50 hover:bg-blue-500/10">
                  Voir le classement complet
                </Button>
              </Link>
            </div>
            
            <Card className="bg-card/40 border-border/50 backdrop-blur p-1">
              <div className="divide-y divide-border/30">
                {isLeaderboardLoading ? null : leaderboard?.slice(0,3).map((user, i) => (
                  <div key={user.id} className="flex items-center gap-4 p-4 bg-muted/5 hover:bg-muted/10 transition-colors rounded-sm">
                    <div className={`font-mono text-xl font-bold w-6 text-center ${i===0 ? 'text-yellow-500' : i===1 ? 'text-slate-400' : 'text-amber-700'}`}>
                      {i+1}
                    </div>
                    <Avatar className="h-10 w-10 border border-primary/20">
                      <AvatarImage src={user.avatarUrl || undefined} />
                      <AvatarFallback>{user.username.substring(0,2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 font-bold">{user.username}</div>
                    <div className="text-primary font-mono bg-primary/10 px-2 py-1 rounded text-sm">{user.reputation} pt</div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </section>

      </div>
    </div>
  );
}