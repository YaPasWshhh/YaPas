import { useListBenchmarks } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";

export default function Benchmarks() {
  const { data: benchmarks, isLoading } = useListBenchmarks();

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 text-center">
        <h1 className="text-4xl font-bold mb-4 font-sans text-primary">Benchmarks</h1>
        <p className="text-muted-foreground">Base de données de tests réels de performances en jeu.</p>
      </motion.div>

      <div className="rounded-md border border-border bg-card/50 backdrop-blur overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>Composant</TableHead>
              <TableHead>Jeu</TableHead>
              <TableHead>Résolution</TableHead>
              <TableHead>Réglages</TableHead>
              <TableHead className="text-right">FPS Moyen</TableHead>
              <TableHead className="text-right">1% Low</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8">Chargement...</TableCell></TableRow>
            ) : benchmarks?.length ? (
              benchmarks.map((b) => (
                <TableRow key={b.id} className="hover:bg-muted/20">
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-[10px] uppercase">{b.hardwareType}</Badge>
                      {b.hardwareName}
                    </div>
                  </TableCell>
                  <TableCell>{b.gameSlug}</TableCell>
                  <TableCell>{b.resolution}</TableCell>
                  <TableCell className="text-muted-foreground">{b.settings || "N/A"}</TableCell>
                  <TableCell className="text-right font-bold text-primary">{b.avgFps}</TableCell>
                  <TableCell className="text-right text-destructive">{b.minFps || "N/A"}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Aucun benchmark disponible.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}