'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Layers } from 'lucide-react';
import { login, signup } from '@/app/auth-actions';
import { ModeToggle } from '@/components/mode-toggle';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';

export default function LoginPage() {
  const [loading, setLoading] = useState(false);

  async function handleLogin(formData: FormData) {
    setLoading(true);
    const result = await login(formData);
    if (result?.error) {
      toast.error(result.error);
      setLoading(false);
    }
  }

  async function handleSignup(formData: FormData) {
    setLoading(true);
    const result = await signup(formData);
    if (result?.error) {
      toast.error(result.error);
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4 text-foreground ambient-bg">
      <div className="absolute right-6 top-6">
        <ModeToggle />
      </div>

      <Card className="w-full max-w-md border-border/60 bg-card/80 shadow-xl backdrop-blur-md">
        <CardHeader className="space-y-2 text-center">
          <div className="mx-auto w-fit rounded-2xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-3 text-white shadow-md">
            <Layers className="h-6 w-6" />
          </div>
          <CardTitle className="text-2xl font-bold">
            Welcome to Local Studio
          </CardTitle>
          <CardDescription>
            Sign in or create a local account to access your workspace
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="mb-6 grid w-full grid-cols-2">
              <TabsTrigger value="login">Log In</TabsTrigger>
              <TabsTrigger value="signup">Create Account</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form action={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login-email">Email</Label>
                  <Input
                    id="login-email"
                    name="email"
                    type="email"
                    placeholder="you@local.dev"
                    autoComplete="email"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="login-password">Password</Label>
                  <Input
                    id="login-password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                  />
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full border-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white"
                >
                  {loading ? 'Signing in...' : 'Log In'}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form action={handleSignup} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signup-name">Name</Label>
                  <Input
                    id="signup-name"
                    name="name"
                    type="text"
                    placeholder="Alex"
                    autoComplete="name"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <Input
                    id="signup-email"
                    name="email"
                    type="email"
                    placeholder="you@local.dev"
                    autoComplete="email"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-password">Password (min 6 chars)</Label>
                  <Input
                    id="signup-password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    minLength={6}
                    required
                  />
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full border-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white"
                >
                  {loading ? 'Creating account...' : 'Create Account'}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </main>
  );
}
