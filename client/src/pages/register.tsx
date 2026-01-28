import React from "react";
import RegisterForm from "@/components/auth/RegisterForm";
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

export default function RegisterPage() {
  const [, setLocation] = useLocation();

  return (
    <Dialog defaultOpen onOpenChange={(open) => !open && setLocation('/')}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create your account</DialogTitle>
          <DialogDescription>Register to manage your webinars and profile.</DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-4">
          <GoogleSignIn onSuccess={() => { window.location.href = "/dashboard"; }} />
          <div className="text-center text-sm text-muted-foreground">or</div>
          <RegisterForm onSuccess={() => { window.location.href = "/dashboard"; }} />
        </div>

        <DialogFooter className="mt-4">
          <div className="text-sm">
            Already have an account? <Link href="/login" className="underline">Sign in</Link>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
