import { useEffect, useRef } from "react";
import { useAuth, useUser } from "@clerk/react";
import { useSyncUser } from "@workspace/api-client-react";

export function SyncUser() {
  const { isSignedIn, isLoaded } = useAuth();
  const { user } = useUser();
  const syncMutation = useSyncUser();
  const syncedRef = useRef(false);

  useEffect(() => {
    if (isLoaded && isSignedIn && user && !syncedRef.current) {
      syncedRef.current = true;
      syncMutation.mutate({
        data: {
          clerkId: user.id,
          username: user.username || user.firstName || "Gamer_" + Math.floor(Math.random() * 10000),
          email: user.primaryEmailAddress?.emailAddress,
          avatarUrl: user.imageUrl,
        }
      });
    }
  }, [isLoaded, isSignedIn, user, syncMutation]);

  return null;
}