import { useGetSubscriptionPlans, useCreateCheckoutSession } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Check, Zap } from "lucide-react";

export default function Premium() {
  const { data: plans, isLoading } = useGetSubscriptionPlans();
  const checkoutMutation = useCreateCheckoutSession();

  const handleSubscribe = (planId: string) => {
    checkoutMutation.mutate({ data: { planId } }, {
      onSuccess: (data) => {
        window.location.href = data.url;
      }
    });
  };

  if (isLoading) return <div className="p-8 text-center animate-pulse">Chargement des offres...</div>;

  return (
    <div className="container mx-auto px-4 py-16">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-16 text-center max-w-3xl mx-auto">
        <h1 className="text-5xl font-bold mb-6 font-sans text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500">
          Passez au niveau supérieur
        </h1>
        <p className="text-xl text-muted-foreground">
          Accédez à des analyses approfondies, des outils exclusifs et rejoignez l'élite de la communauté Yapas.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto items-center">
        {plans?.map((plan, index) => {
          const isPremium = plan.tier === 'premium';
          const isVip = plan.tier === 'vip';
          
          return (
            <motion.div 
              key={plan.id} 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: index * 0.1 }}
              className={`h-full ${isPremium ? 'md:-mt-8 md:mb-8' : ''}`}
            >
              <Card className={`h-full flex flex-col relative overflow-hidden transition-all duration-300 ${
                isPremium ? 'border-primary shadow-[0_0_40px_-10px_rgba(124,58,237,0.5)] scale-105 z-10' : 'border-border/50 bg-card/40'
              } ${isVip ? 'border-amber-500/50' : ''}`}>
                
                {isPremium && (
                  <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-primary via-blue-500 to-primary" />
                )}
                
                <CardHeader className="text-center pt-8">
                  {isPremium && (
                    <div className="absolute top-4 right-4">
                      <Zap className="w-5 h-5 text-primary fill-primary" />
                    </div>
                  )}
                  <CardTitle className="text-2xl mb-2">{plan.name}</CardTitle>
                  <div className="flex justify-center items-baseline gap-1">
                    <span className="text-5xl font-bold font-mono">{plan.priceMonthly}€</span>
                    <span className="text-muted-foreground font-medium">/mois</span>
                  </div>
                </CardHeader>
                
                <CardContent className="flex-1 pt-6">
                  <ul className="space-y-4">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <Check className={`w-5 h-5 shrink-0 ${isPremium ? 'text-primary' : isVip ? 'text-amber-500' : 'text-muted-foreground'}`} />
                        <span className="text-sm text-foreground/80">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                
                <CardFooter className="pb-8 pt-6">
                  <Button 
                    className="w-full h-12 text-lg font-bold" 
                    variant={isPremium ? "default" : isVip ? "outline" : "secondary"}
                    onClick={() => handleSubscribe(plan.id)}
                    disabled={checkoutMutation.isPending}
                  >
                    {plan.tier === 'free' ? 'Plan Actuel' : 'S\'abonner'}
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}