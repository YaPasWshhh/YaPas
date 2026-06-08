import { useState } from "react";
import { useListHardware, useCompareHardware } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion } from "framer-motion";
import { Check, X } from "lucide-react";

export default function ComparerHardware() {
  const [type, setType] = useState<string>("GPU");
  const [id1, setId1] = useState<string>("");
  const [id2, setId2] = useState<string>("");

  const { data: items } = useListHardware({ type });
  const compareMutation = useCompareHardware();

  const handleCompare = () => {
    if (!id1 || !id2) return;
    compareMutation.mutate({ data: { ids: [Number(id1), Number(id2)] } });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 text-center">
        <h1 className="text-4xl font-bold mb-4 font-sans text-primary">Comparateur de Composants</h1>
        <p className="text-muted-foreground">Mettez deux composants face à face pour faire le meilleur choix.</p>
      </motion.div>

      <Card className="bg-card/50 backdrop-blur border-border mb-8 max-w-4xl mx-auto">
        <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div className="space-y-2">
            <Select value={type} onValueChange={(v) => { setType(v); setId1(""); setId2(""); }}>
              <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="GPU">Carte Graphique (GPU)</SelectItem>
                <SelectItem value="CPU">Processeur (CPU)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Select value={id1} onValueChange={setId1}>
              <SelectTrigger><SelectValue placeholder="Composant 1" /></SelectTrigger>
              <SelectContent>
                {items?.map(i => <SelectItem key={i.id} value={i.id.toString()}>{i.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Select value={id2} onValueChange={setId2}>
              <SelectTrigger><SelectValue placeholder="Composant 2" /></SelectTrigger>
              <SelectContent>
                {items?.map(i => <SelectItem key={i.id} value={i.id.toString()}>{i.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
        <div className="px-6 pb-6 flex justify-center">
          <Button 
            onClick={handleCompare}
            disabled={!id1 || !id2 || id1 === id2 || compareMutation.isPending}
            className="w-full md:w-auto md:px-12"
          >
            Comparer
          </Button>
        </div>
      </Card>

      {compareMutation.isSuccess && compareMutation.data && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {compareMutation.data.items.map((item, idx) => (
            <motion.div key={item.id} initial={{ opacity: 0, x: idx === 0 ? -20 : 20 }} animate={{ opacity: 1, x: 0 }}>
              <Card className="h-full bg-card/80 border-border overflow-hidden">
                {item.imageUrl && (
                  <div className="h-48 bg-black/40 flex items-center justify-center p-4">
                    <img src={item.imageUrl} alt={item.name} className="max-h-full object-contain" />
                  </div>
                )}
                <CardHeader className="text-center border-b border-border bg-muted/20">
                  <div className="text-sm font-bold text-primary tracking-widest uppercase mb-1">{item.brand}</div>
                  <CardTitle className="text-2xl">{item.name}</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-border">
                    <div className="flex justify-between p-4 bg-muted/10">
                      <span className="text-muted-foreground">Score Yapas</span>
                      <span className="font-bold text-primary">{item.score}</span>
                    </div>
                    <div className="flex justify-between p-4">
                      <span className="text-muted-foreground">Prix estimé</span>
                      <span className="font-semibold">{item.price ? `${item.price} €` : "N/A"}</span>
                    </div>
                    <div className="flex justify-between p-4 bg-muted/10">
                      <span className="text-muted-foreground">TDP</span>
                      <span className="font-semibold">{item.tdp ? `${item.tdp} W` : "N/A"}</span>
                    </div>
                    
                    {/* Render specs dynamically */}
                    {item.specs && typeof item.specs === 'object' && Object.entries(item.specs).map(([key, val], i) => (
                      <div key={key} className={`flex justify-between p-4 ${i % 2 === 0 ? '' : 'bg-muted/10'}`}>
                        <span className="text-muted-foreground capitalize">{key.replace(/_/g, ' ')}</span>
                        <span className="font-semibold text-right max-w-[50%]">{String(val)}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}