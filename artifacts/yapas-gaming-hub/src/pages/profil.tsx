import { useGetMe, useUpdateMe, useCreatePortalSession } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { useEffect } from "react";
import { toast } from "sonner";
import { CreditCard, Star, Shield, LogOut } from "lucide-react";
import { useClerk } from "@clerk/react";
import { format } from "date-fns";

export default function Profil() {
  const { data: profile, isLoading } = useGetMe();
  const updateMutation = useUpdateMe();
  const portalMutation = useCreatePortalSession();
  const { signOut } = useClerk();

  const form = useForm({
    defaultValues: {
      username: "",
      bio: ""
    }
  });

  useEffect(() => {
    if (profile) {
      form.reset({
        username: profile.username || "",
        bio: profile.bio || ""
      });
    }
  }, [profile, form]);

  const onSubmit = (data: any) => {
    updateMutation.mutate({ data }, {
      onSuccess: () => toast.success("Profil mis à jour avec succès.")
    });
  };

  const handleManageSubscription = () => {
    portalMutation.mutate({}, {
      onSuccess: (data) => {
        window.location.href = data.url;
      }
    });
  };

  if (isLoading) return <div className="p-8 text-center">Chargement du profil...</div>;
  if (!profile) return <div className="p-8 text-center text-destructive">Profil introuvable. Veuillez vous connecter.</div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        <div className="md:col-span-1 space-y-6">
          <Card className="bg-card/50 border-border text-center overflow-hidden">
            <div className="h-24 bg-gradient-to-r from-primary/20 to-blue-500/20" />
            <CardContent className="pt-0 relative px-4 pb-6">
              <Avatar className="h-24 w-24 mx-auto -mt-12 mb-4 border-4 border-background bg-muted">
                <AvatarImage src={profile.avatarUrl || undefined} />
                <AvatarFallback className="text-2xl">{profile.username?.substring(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <h2 className="text-2xl font-bold mb-1">{profile.username}</h2>
              <div className="flex justify-center gap-2 mb-4">
                <Badge variant={profile.tier === 'free' ? "secondary" : "default"} className={profile.tier === 'premium' ? 'bg-primary' : profile.tier === 'vip' ? 'bg-amber-500' : ''}>
                  {profile.tier.toUpperCase()}
                </Badge>
                {profile.role === 'admin' && <Badge variant="destructive">ADMIN</Badge>}
              </div>
              <div className="flex justify-center items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1"><Star className="w-4 h-4 fill-primary text-primary"/> {profile.reputation} Rép.</span>
                <span className="flex items-center gap-1"><Shield className="w-4 h-4"/> Nv. {profile.level}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-border">
            <CardContent className="p-4 space-y-4">
              <Button variant="outline" className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => signOut()}>
                <LogOut className="mr-2 h-4 w-4" /> Déconnexion
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2 space-y-6">
          <Card className="bg-card/50 border-border">
            <CardHeader>
              <CardTitle>Abonnement</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-4 bg-muted/20 rounded-lg border border-border/50">
                <div>
                  <div className="font-semibold text-lg mb-1">Plan {profile.tier.charAt(0).toUpperCase() + profile.tier.slice(1)}</div>
                  {profile.subscriptionExpiresAt && (
                    <div className="text-sm text-muted-foreground">
                      Renouvellement le {format(new Date(profile.subscriptionExpiresAt), "dd/MM/yyyy")}
                    </div>
                  )}
                </div>
                {profile.tier !== 'free' ? (
                  <Button variant="outline" onClick={handleManageSubscription} disabled={portalMutation.isPending}>
                    <CreditCard className="mr-2 h-4 w-4" /> Gérer
                  </Button>
                ) : (
                  <Button onClick={() => window.location.href = '/premium'}>
                    <Zap className="mr-2 h-4 w-4 fill-current" /> Améliorer
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-border">
            <CardHeader>
              <CardTitle>Paramètres du Profil</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label>Nom d'utilisateur</Label>
                  <Input {...form.register("username")} className="bg-background" />
                </div>
                <div className="space-y-2">
                  <Label>Biographie</Label>
                  <Textarea {...form.register("bio")} className="bg-background min-h-[100px]" placeholder="Parlez-nous de votre setup..." />
                </div>
                <Button type="submit" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? "Enregistrement..." : "Enregistrer les modifications"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

      </motion.div>
    </div>
  );
}