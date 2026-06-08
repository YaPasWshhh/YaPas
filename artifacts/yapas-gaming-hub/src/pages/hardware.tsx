import { useState } from "react";
import { useListHardware } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Cpu, Zap, DollarSign } from "lucide-react";

export default function Hardware() {
  const [type, setType] = useState<string>("");
  const { data: hardware, isLoading } = useListHardware({ type: type || undefined });

  const types = ["GPU", "CPU", "RAM", "SSD"];

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-4xl font-bold mb-4 font-sans text-primary">Base de données Hardware</h1>
        <p className="text-muted-foreground mb-6">Comparez les derniers composants et trouvez le meilleur rapport performances/prix.</p>
        
        <div className="flex flex-wrap gap-2">
          <Button variant={type === "" ? "default" : "outline"} onClick={() => setType("")}>Tous</Button>
          {types.map(t => (
            <Button key={t} variant={type === t ? "default" : "outline"} onClick={() => setType(t)}>{t}</Button>
          ))}
        </div>
      </motion.div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <Card key={i} className="h-64 animate-pulse bg-muted" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {hardware?.map((item, index) => (
            <motion.div key={item.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
              <Card className="h-full bg-card/50 backdrop-blur border-border hover:border-primary transition-colors">
                {item.imageUrl && (
                  <div className="h-40 p-4 flex items-center justify-center bg-black/40">
                    <img src={item.imageUrl} alt={item.name} className="max-h-full object-contain" />
                  </div>
                )}
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="secondary">{item.brand}</Badge>
                    <Badge variant="outline" className="border-primary text-primary">Score: {item.score}</Badge>
                  </div>
                  <CardTitle className="text-lg">{item.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col gap-2 text-sm text-muted-foreground">
                    {item.price && <div className="flex items-center"><DollarSign className="w-4 h-4 mr-2"/> {item.price} €</div>}
                    {item.tdp && <div className="flex items-center"><Zap className="w-4 h-4 mr-2"/> {item.tdp} W TDP</div>}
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