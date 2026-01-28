import React from "react";
import LoginForm from "@/components/auth/LoginForm";
import GoogleSignIn from "@/components/auth/GoogleSignIn";
import { Link, useLocation } from "wouter";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

export default function LoginPage() {
  const [, setLocation] = useLocation();

  return (
    <Dialog defaultOpen onOpenChange={(open) => !open && setLocation('/')}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Sign In</DialogTitle>
          <DialogDescription>Sign in to access your account.</DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-4">
          <GoogleSignIn onSuccess={() => { window.location.href = "/dashboard"; }} />
          <div className="text-center text-sm text-muted-foreground">or</div>
          <LoginForm onSuccess={() => { window.location.href = "/dashboard"; }} />
        </div>

        <DialogFooter className="mt-4">
          <div className="text-sm">
            Don't have an account? <Link href="/register" className="underline">Register</Link>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
