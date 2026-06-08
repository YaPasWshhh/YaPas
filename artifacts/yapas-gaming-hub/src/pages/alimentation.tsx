import { useState } from "react";
import { useCalculatePsu, useListHardware } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { motion } from "framer-motion";
import { Battery, Zap } from "lucide-react";

export default function Alimentation() {
  const [cpuId, setCpuId] = useState<string>("");
  const [gpuId, setGpuId] = useState<string>("");
  const [extraComponents, setExtraComponents] = useState<number[]>([3]);

  const { data: cpus } = useListHardware({ type: "CPU" });
  const { data: gpus } = useListHardware({ type: "GPU" });

  const psuMutation = useCalculatePsu();

  const handleCalculate = () => {
    if (!cpuId || !gpuId) return;
    psuMutation.mutate({
      data: {
        cpuId: Number(cpuId),
        gpuId: Number(gpuId),
        extraComponents: extraComponents[0]
      }
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 text-center">
        <h1 className="text-4xl font-bold mb-4 font-sans text-primary">Calculateur d'Alimentation</h1>
        <p className="text-muted-foreground">Déterminez la puissance (Watts) recommandée pour votre PC de jeu.</p>
      </motion.div>

      <Card className="bg-card/50 backdrop-blur border-border mb-8">
        <CardContent className="pt-6 space-y-6">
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

          <div className="space-y-4">
            <div className="flex justify-between">
              <Label>Composants annexes (Ventilos, Disques, RGB...)</Label>
              <span className="text-primary font-bold">{extraComponents[0]} composants</span>
            </div>
            <Slider 
              value={extraComponents} 
              onValueChange={setExtraComponents} 
              max={15} 
              min={1} 
              step={1}
            />
          </div>

          <Button 
            className="w-full" 
            onClick={handleCalculate}
            disabled={!cpuId || !gpuId || psuMutation.isPending}
          >
            {psuMutation.isPending ? "Calcul..." : "Estimer la puissance"}
          </Button>
        </CardContent>
      </Card>

      {psuMutation.isSuccess && psuMutation.data && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-gradient-to-br from-card to-card border-primary text-center">
            <CardContent className="pt-8 pb-8">
              <Battery className="w-16 h-16 mx-auto mb-4 text-primary" />
              <h3 className="text-xl text-muted-foreground mb-2">Puissance d'alimentation recommandée</h3>
              <div className="text-6xl font-bold text-foreground mb-4 flex items-center justify-center gap-2">
                <Zap className="w-10 h-10 text-primary" />
                {psuMutation.data.recommendedWatts} W
              </div>
              <p className="text-sm text-muted-foreground mb-6">
                (Consommation minimale estimée : {psuMutation.data.minimumWatts} W)
              </p>
              
              {psuMutation.data.notes && (
                <div className="p-4 bg-secondary/50 rounded-lg text-sm text-left border border-border">
                  {psuMutation.data.notes}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}