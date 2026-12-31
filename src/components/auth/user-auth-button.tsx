"use client";

import { SignInButton, UserButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { User, Bookmark, Layers, CreditCard, Telescope } from "lucide-react";
import { useAppAuth } from "./app-auth-provider";
import { clerkAppearance } from "@/components/auth/clerk-appearance";

/**
 * User Authentication Button
 *
 * Displays sign-in button when logged out, user avatar button when logged in.
 * Uses Clerk's modal sign-in for seamless UX without page navigation.
 *
 * The UserButton includes:
 * - User avatar/initials
 * - Dropdown with account management links
 * - Sign out option
 */
export function UserAuthButton({
  showCollectionsLink = true,
  inline = false,
}: {
  showCollectionsLink?: boolean;
  inline?: boolean;
}) {
  const auth = useAppAuth();
  const style = inline
    ? "min-h-11 gap-2 font-display"
    : "min-h-11 min-w-11 gap-1.5 font-display text-foreground hover:text-primary";
  const label = inline ? undefined : "sr-only lg:not-sr-only";

  if (auth.mode === "none") {
    if (inline) {
      return <p role="status" className="text-sm text-amber-glow">Sign-in is currently unavailable.</p>;
    }
    return (
      <Button
        variant="ghost"
        size="sm"
        className={style}
        disabled
        title="Authentication is not configured"
      >
        <User className="w-4 h-4" />
        <span className={label}>Auth Off</span>
      </Button>
    );
  }

  if (!auth.isLoaded) {
    return (
      <Button
        variant={inline ? "default" : "ghost"}
        size="sm"
        className={style}
        disabled
      >
        <User className="w-4 h-4" />
        <span className={label}>Loading</span>
      </Button>
    );
  }

  if (!auth.isSignedIn) {
    return (
      <SignInButton mode="modal">
        <Button
          variant={inline ? "default" : "ghost"}
          size="sm"
          className={style}
        >
          <User className="w-4 h-4" />
          <span className={label}>Sign In</span>
        </Button>
      </SignInButton>
    );
  }

  return (
    <UserButton appearance={clerkAppearance}>
      <UserButton.MenuItems>
        <UserButton.Link
          href="/user/observatory"
          label="My Observatory"
          labelIcon={<Telescope className="h-4 w-4" />}
        />
        <UserButton.Link
          href="/user/saved-objects"
          label="Saved Objects"
          labelIcon={<Bookmark className="h-4 w-4" />}
        />
        {showCollectionsLink ? (
          <UserButton.Link
            href="/user/collections"
            label="Collections"
            labelIcon={<Layers className="h-4 w-4" />}
          />
        ) : null}
        <UserButton.Link
          href="/settings/billing"
          label="Billing"
          labelIcon={<CreditCard className="h-4 w-4" />}
        />
      </UserButton.MenuItems>
    </UserButton>
  );
}
