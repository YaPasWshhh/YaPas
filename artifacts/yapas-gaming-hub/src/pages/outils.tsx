import { Link } from "wouter";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Activity, Cpu, Battery, BarChart2 } from "lucide-react";

export default function Outils() {
  const tools = [
    {
      title: "Simulateur FPS",
      description: "Estimez vos performances en jeu avec différentes combinaisons de composants.",
      icon: Activity,
      href: "/outils/simulateur-fps",
      color: "text-blue-500"
    },
    {
      title: "Calculateur Bottleneck",
      description: "Vérifiez si votre CPU limite les performances de votre carte graphique.",
      icon: Cpu,
      href: "/outils/bottleneck",
      color: "text-purple-500"
    },
    {
      title: "Calculateur Alimentation",
      description: "Déterminez la puissance nécessaire pour votre configuration.",
      icon: Battery,
      href: "/outils/alimentation",
      color: "text-green-500"
    },
    {
      title: "Comparateur Hardware",
      description: "Comparez les spécifications techniques de plusieurs composants.",
      icon: BarChart2,
      href: "/hardware/comparer",
      color: "text-orange-500"
    }
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12 text-center max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold mb-4 font-sans text-primary">Boîte à Outils</h1>
        <p className="text-muted-foreground text-lg">Optimisez, simulez et comparez. Les outils indispensables pour monter ou upgrader votre setup.</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {tools.map((tool, index) => {
          const Icon = tool.icon;
          return (
            <motion.div key={tool.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
              <Link href={tool.href}>
                <Card className="h-full hover:border-primary transition-colors cursor-pointer bg-card/50 backdrop-blur group">
                  <CardHeader>
                    <Icon className={`w-10 h-10 mb-4 ${tool.color} group-hover:scale-110 transition-transform`} />
                    <CardTitle className="text-2xl">{tool.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{tool.description}</p>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}