"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Zap, Mail, ArrowLeft } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    });

    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    setSent(true);
    setLoading(false);
    toast.success("Password reset email sent");
  };

  return (
    <div>
      <div className="flex items-center gap-2 mb-8 lg:hidden">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-yellow-500">
          <Zap className="h-5 w-5 text-slate-900" />
        </div>
        <span className="text-xl font-bold">Solar Steve</span>
      </div>

      <div className="mb-8">
        <h2 className="text-2xl font-bold tracking-tight">Reset your password</h2>
        <p className="text-muted-foreground mt-1">
          Enter your email and we&apos;ll send you a link to reset your password
        </p>
      </div>

      {sent ? (
        <div className="space-y-4">
          <div className="flex items-center justify-center w-16 h-16 mx-auto rounded-full bg-green-100">
            <Mail className="h-8 w-8 text-green-600" />
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              We&apos;ve sent a password reset link to <span className="font-medium text-foreground">{email}</span>.
              Check your inbox and follow the link to reset your password.
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              Didn&apos;t receive the email? Check your spam folder or try again.
            </p>
          </div>
          <Button
            variant="outline"
            className="w-full"
            onClick={() => {
              setSent(false);
              setEmail("");
            }}
          >
            Try a different email
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
               placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Sending..." : "Send reset link"}
          </Button>
        </form>
      )}

      <p className="text-center text-sm text-muted-foreground mt-6">
        <Link href="/login" className="inline-flex items-center gap-1 text-primary hover:underline">
          <ArrowLeft className="h-3 w-3" />
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
