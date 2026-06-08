import { Link } from "wouter";
import { useUser, UserButton, SignInButton } from "@clerk/react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { user, isLoaded } = useUser();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 max-w-screen-2xl items-center px-4">
        <Link href="/" className="mr-6 flex items-center space-x-2">
          <span className="hidden font-bold sm:inline-block text-primary">
            YAPAS GAMING HUB
          </span>
        </Link>
        <nav className="flex flex-1 items-center space-x-6 text-sm font-medium">
          <Link href="/actualites" className="transition-colors hover:text-foreground/80 text-foreground/60">Actualités</Link>
          <Link href="/hardware" className="transition-colors hover:text-foreground/80 text-foreground/60">Hardware</Link>
          <Link href="/outils" className="transition-colors hover:text-foreground/80 text-foreground/60">Outils</Link>
          <Link href="/jeux" className="transition-colors hover:text-foreground/80 text-foreground/60">Jeux</Link>
          <Link href="/communaute" className="transition-colors hover:text-foreground/80 text-foreground/60">Communauté</Link>
          <Link href="/premium" className="transition-colors hover:text-foreground/80 text-primary">Premium</Link>
        </nav>
        <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
          {isLoaded && !user && (
            <SignInButton mode="modal">
              <Button variant="default" size="sm">Connexion</Button>
            </SignInButton>
          )}
          {isLoaded && user && (
            <UserButton afterSignOutUrl="/" />
          )}
        </div>
      </div>
    </header>
  );
}