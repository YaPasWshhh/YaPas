import { useListConfigurations } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Cpu, DollarSign, Monitor } from "lucide-react";

export default function Configurations() {
  const { data: configs, isLoading } = useListConfigurations();

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12 text-center max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold mb-4 font-sans text-primary">Configurations Recommandées</h1>
        <p className="text-muted-foreground">Des setups PC équilibrés et optimisés par nos experts pour chaque budget.</p>
      </motion.div>

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {[1, 2].map(i => <Card key={i} className="h-96 animate-pulse bg-muted" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {configs?.map((config, index) => (
            <motion.div key={config.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
              <Card className="h-full flex flex-col border-border bg-card/50 hover:border-primary transition-all duration-300">
                {config.imageUrl && (
                  <div className="h-48 overflow-hidden rounded-t-xl">
                    <img src={config.imageUrl} alt={config.name} className="w-full h-full object-cover" />
                  </div>
                )}
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="secondary" className="bg-primary/20 text-primary">{config.budget}</Badge>
                    <Badge variant="outline">{config.useCase}</Badge>
                  </div>
                  <CardTitle className="text-2xl">{config.name}</CardTitle>
                </CardHeader>
                <CardContent className="flex-1">
                  <div className="flex gap-4 mb-6 text-sm text-muted-foreground border-b border-border/50 pb-4">
                    {config.resolution && (
                      <div className="flex items-center gap-1"><Monitor className="w-4 h-4"/> {config.resolution}</div>
                    )}
                    {config.targetFps && (
                      <div className="flex items-center gap-1"><Cpu className="w-4 h-4"/> {config.targetFps}+ FPS</div>
                    )}
                  </div>
                  
                  <div className="space-y-3">
                    <h4 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground mb-3">Composants Principaux</h4>
                    {config.components?.map((comp, i) => (
                      <div key={i} className="flex justify-between items-center text-sm">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-foreground w-12">{comp.type}</span>
                          <span className="text-muted-foreground">{comp.name}</span>
                        </div>
                        <span className="font-mono">{comp.price}€</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
                <CardFooter className="bg-muted/10 border-t border-border mt-auto pt-6">
                  <div className="w-full flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">Budget estimé</span>
                    <span className="text-3xl font-bold font-mono text-primary flex items-center"><DollarSign className="w-6 h-6"/> {config.totalPrice}</span>
                  </div>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}