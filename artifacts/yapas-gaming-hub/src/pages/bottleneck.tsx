import { useState } from "react";
import { useCalculateBottleneck, useListHardware } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2 } from "lucide-react";

export default function Bottleneck() {
  const [cpuId, setCpuId] = useState<string>("");
  const [gpuId, setGpuId] = useState<string>("");
  const [resolution, setResolution] = useState<string>("1080p");

  const { data: cpus } = useListHardware({ type: "CPU" });
  const { data: gpus } = useListHardware({ type: "GPU" });

  const bottleneckMutation = useCalculateBottleneck();

  const handleCalculate = () => {
    if (!cpuId || !gpuId) return;
    bottleneckMutation.mutate({
      data: {
        cpuId: Number(cpuId),
        gpuId: Number(gpuId),
        resolution
      }
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 text-center">
        <h1 className="text-4xl font-bold mb-4 font-sans text-primary">Calculateur Bottleneck</h1>
        <p className="text-muted-foreground">Vérifiez si l'un de vos composants limite les performances de l'autre.</p>
      </motion.div>

      <Card className="bg-card/50 backdrop-blur border-border mb-8">
        <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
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
            <Label>Résolution cible</Label>
            <Select value={resolution} onValueChange={setResolution}>
              <SelectTrigger><SelectValue placeholder="Résolution" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="1080p">1080p (FHD)</SelectItem>
                <SelectItem value="1440p">1440p (QHD)</SelectItem>
                <SelectItem value="4k">4K (UHD)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
        <div className="px-6 pb-6">
          <Button 
            className="w-full" 
            onClick={handleCalculate}
            disabled={!cpuId || !gpuId || bottleneckMutation.isPending}
          >
            {bottleneckMutation.isPending ? "Calcul en cours..." : "Calculer le goulot d'étranglement"}
          </Button>
        </div>
      </Card>

      {bottleneckMutation.isSuccess && bottleneckMutation.data && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
          <Card className="bg-card/50 backdrop-blur border-primary overflow-hidden">
            <div className="h-1 w-full bg-gradient-to-r from-primary to-destructive" />
            <CardHeader>
              <CardTitle className="text-2xl">Analyse des performances</CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              
              <div>
                <div className="flex justify-between mb-2">
                  <span className="font-semibold">Utilisation CPU</span>
                  <span className={bottleneckMutation.data.cpuBottleneck > 80 ? "text-destructive font-bold" : ""}>
                    {100 - bottleneckMutation.data.cpuBottleneck}%
                  </span>
                </div>
                <Progress value={100 - bottleneckMutation.data.cpuBottleneck} className="h-3 bg-secondary" />
                {bottleneckMutation.data.cpuBottleneck > 20 && (
                  <p className="text-sm text-destructive mt-2 flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4" /> CPU Bottleneck: {bottleneckMutation.data.cpuBottleneck}%
                  </p>
                )}
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="font-semibold">Utilisation GPU</span>
                  <span className={bottleneckMutation.data.gpuBottleneck > 80 ? "text-destructive font-bold" : ""}>
                    {100 - bottleneckMutation.data.gpuBottleneck}%
                  </span>
                </div>
                <Progress value={100 - bottleneckMutation.data.gpuBottleneck} className="h-3 bg-secondary" />
                {bottleneckMutation.data.gpuBottleneck > 20 && (
                  <p className="text-sm text-destructive mt-2 flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4" /> GPU Bottleneck: {bottleneckMutation.data.gpuBottleneck}%
                  </p>
                )}
              </div>

              <div className="p-4 rounded-lg bg-secondary/50 border border-border mt-6">
                <div className="flex items-start gap-3">
                  {Math.max(bottleneckMutation.data.cpuBottleneck, bottleneckMutation.data.gpuBottleneck) > 15 ? (
                    <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-6 h-6 text-green-500 shrink-0" />
                  )}
                  <div>
                    <h4 className="font-semibold mb-1">Recommandation</h4>
                    <p className="text-muted-foreground">{bottleneckMutation.data.recommendation}</p>
                  </div>
                </div>
              </div>

            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}