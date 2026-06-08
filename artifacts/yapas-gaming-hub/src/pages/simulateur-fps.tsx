import { useState } from "react";
import { useSimulateFps, useListHardware, useListGames } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { motion } from "framer-motion";

export default function FpsSimulator() {
  const [cpuId, setCpuId] = useState<string>("");
  const [gpuId, setGpuId] = useState<string>("");
  const [ram, setRam] = useState<string>("16");
  const [gameSlug, setGameSlug] = useState<string>("");
  const [resolution, setResolution] = useState<string>("1080p");
  const [quality, setQuality] = useState<string>("high");

  const { data: cpus } = useListHardware({ type: "CPU" });
  const { data: gpus } = useListHardware({ type: "GPU" });
  const { data: games } = useListGames();

  const simulateMutation = useSimulateFps();

  const handleSimulate = () => {
    if (!cpuId || !gpuId || !gameSlug) return;
    simulateMutation.mutate({
      data: {
        cpuId: Number(cpuId),
        gpuId: Number(gpuId),
        ramGb: Number(ram),
        gameSlug,
        resolution,
        quality
      }
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 text-center">
        <h1 className="text-4xl font-bold mb-4 font-sans text-primary">Simulateur FPS</h1>
        <p className="text-muted-foreground">Estimez vos performances en jeu avec précision.</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        <Card className="md:col-span-5 bg-card/50 backdrop-blur border-border">
          <CardHeader>
            <CardTitle>Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Processeur (CPU)</Label>
              <Select value={cpuId} onValueChange={setCpuId}>
                <SelectTrigger><SelectValue placeholder="Sélectionner un CPU" /></SelectTrigger>
                <SelectContent>
                  {cpus?.map(c => <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Carte Graphique (GPU)</Label>
              <Select value={gpuId} onValueChange={setGpuId}>
                <SelectTrigger><SelectValue placeholder="Sélectionner un GPU" /></SelectTrigger>
                <SelectContent>
                  {gpus?.map(g => <SelectItem key={g.id} value={g.id.toString()}>{g.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>RAM (Go)</Label>
              <Select value={ram} onValueChange={setRam}>
                <SelectTrigger><SelectValue placeholder="Quantité de RAM" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="8">8 Go</SelectItem>
                  <SelectItem value="16">16 Go</SelectItem>
                  <SelectItem value="32">32 Go</SelectItem>
                  <SelectItem value="64">64 Go</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Jeu</Label>
              <Select value={gameSlug} onValueChange={setGameSlug}>
                <SelectTrigger><SelectValue placeholder="Sélectionner un jeu" /></SelectTrigger>
                <SelectContent>
                  {games?.map(g => <SelectItem key={g.id} value={g.slug}>{g.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Résolution</Label>
              <Select value={resolution} onValueChange={setResolution}>
                <SelectTrigger><SelectValue placeholder="Résolution" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="1080p">1080p (FHD)</SelectItem>
                  <SelectItem value="1440p">1440p (QHD)</SelectItem>
                  <SelectItem value="4k">4K (UHD)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Qualité Graphique</Label>
              <Select value={quality} onValueChange={setQuality}>
                <SelectTrigger><SelectValue placeholder="Qualité" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Faible</SelectItem>
                  <SelectItem value="medium">Moyenne</SelectItem>
                  <SelectItem value="high">Haute</SelectItem>
                  <SelectItem value="ultra">Ultra</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button 
              className="w-full mt-4" 
              onClick={handleSimulate}
              disabled={!cpuId || !gpuId || !gameSlug || simulateMutation.isPending}
            >
              {simulateMutation.isPending ? "Simulation..." : "Lancer la simulation"}
            </Button>
          </CardContent>
        </Card>

        <div className="md:col-span-7">
          {simulateMutation.isSuccess && simulateMutation.data ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
              <Card className="bg-card/50 backdrop-blur border-primary shadow-[0_0_30px_-5px_rgba(124,58,237,0.3)]">
                <CardHeader>
                  <CardTitle className="text-2xl text-center">Résultats Estimés</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-center gap-8 mb-8 text-center">
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">FPS Min (1% Low)</div>
                      <div className="text-3xl font-bold text-destructive">{simulateMutation.data.fpsMin}</div>
                    </div>
                    <div>
                      <div className="text-sm text-primary mb-1">FPS Moyen</div>
                      <div className="text-5xl font-bold text-primary">{simulateMutation.data.fpsMean}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">FPS Max</div>
                      <div className="text-3xl font-bold text-green-500">{simulateMutation.data.fpsMax}</div>
                    </div>
                  </div>

                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[
                        { name: 'Min', fps: simulateMutation.data.fpsMin, fill: 'hsl(var(--destructive))' },
                        { name: 'Moyen', fps: simulateMutation.data.fpsMean, fill: 'hsl(var(--primary))' },
                        { name: 'Max', fps: simulateMutation.data.fpsMax, fill: 'hsl(142.1 76.2% 36.3%)' }
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                        <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" />
                        <YAxis stroke="hsl(var(--muted-foreground))" />
                        <Tooltip 
                          contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}
                          itemStyle={{ color: 'hsl(var(--foreground))' }}
                        />
                        <Bar dataKey="fps" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  
                  {simulateMutation.data.notes && (
                    <div className="mt-6 p-4 bg-muted/50 rounded-lg text-sm">
                      <strong className="block mb-1 text-primary">Notes d'optimisation :</strong>
                      {simulateMutation.data.notes}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <div className="h-full flex items-center justify-center border-2 border-dashed border-border rounded-xl bg-card/20 p-8 text-center text-muted-foreground">
              Sélectionnez vos composants et lancez la simulation pour voir les résultats.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}