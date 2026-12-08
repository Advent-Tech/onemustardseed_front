import { API_URL, mediaUrl } from "../lib/api";
import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/ui/card";
import { Mail, Lock, ChevronLeft, Github, Globe, User, Baby } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/register")({
  validateSearch: (search: Record<string, unknown>): { redirect?: string; theme?: string } => {
    return {
      redirect: search.redirect as string | undefined,
      theme: search.theme as string | undefined,
    }
  },
  component: RegisterPage,
});

function RegisterPage() {
  const { redirect, theme } = useSearch({ from: "/register" });
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (data.success) {
        localStorage.setItem("user_auth", "true");
        localStorage.setItem("user_token", data.token);
        localStorage.setItem("user_data", JSON.stringify(data.user));
        if (theme === "kids") {
          toast.success("Account created! Welcome to KidsBibleFlix.");
        } else {
          toast.success("Account created successfully! Welcome to One Mustard Seed.");
        }
        if (redirect) {
          navigate({ to: redirect });
        } else {
          navigate({ to: "/profile" });
        }
      } else {
        toast.error(data.message || "Registration failed");
      }
    } catch (error) {
      toast.error("Network error. Please try again later.");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="theme-light min-h-screen bg-gradient-to-br from-[#bfe3a0] via-[#dcebc4] to-[#ffe9a8] text-foreground flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-[-12%] left-[-8%] h-[46%] w-[46%] rounded-full bg-[#8cb43c]/35" />
      <div className="absolute top-[18%] right-[8%] h-24 w-24 rounded-full bg-[#ffd23f]/70" />
      <div className="absolute bottom-[-14%] right-[-8%] h-[50%] w-[50%] rounded-full bg-[#ffd23f]/45" />
      <div className="absolute bottom-[12%] left-[7%] h-16 w-16 rounded-full bg-white/60" />

      <Link
        to="/"
        className="absolute top-8 left-8 flex items-center gap-2 text-sm font-bold tracking-widest text-muted-foreground hover:text-primary transition-all group"
      >
        <ChevronLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
        BACK TO HUB
      </Link>

      <div className="w-full max-w-[450px] space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700 mt-12 mb-8">
        <div className="text-center space-y-2">
          {theme === "kids" ? (
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-blue-500 text-white shadow-xl mb-4">
              <Baby className="h-8 w-8" />
            </div>
          ) : (
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-forest-deep text-cream shadow-xl mb-4">
              <Globe className="h-8 w-8" />
            </div>
          )}
          {theme === "kids" ? (
            <>
              <h1 className="font-display text-4xl font-medium">Join <span className="italic text-blue-500 font-bold">KidsBibleFlix</span></h1>
              <p className="text-muted-foreground">Create your account to unlock kid-safe content</p>
            </>
          ) : (
            <>
              <h1 className="font-display text-4xl font-medium">Join the <span className="italic text-primary">Community</span></h1>
              <p className="text-muted-foreground">Create your One Mustard Seed account</p>
            </>
          )}
        </div>

        <Card className="border-white bg-white shadow-[0_40px_80px_-40px_rgba(30,90,40,0.55)] ring-1 ring-black/5 rounded-[2.5rem] p-4">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl">Register</CardTitle>
            <CardDescription>Enter your details below to create an account</CardDescription>
          </CardHeader>
          <form onSubmit={handleRegister}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="name"
                    type="text"
                    placeholder="John Doe"
                    className="pl-10 h-12 rounded-xl bg-[#f6faee] border-[#d7e8bd]"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@example.com"
                    className="pl-10 h-12 rounded-xl bg-[#f6faee] border-[#d7e8bd]"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    className="pl-10 h-12 rounded-xl bg-[#f6faee] border-[#d7e8bd]"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button
                type="submit"
                className={`w-full h-12 rounded-xl text-white font-bold uppercase tracking-widest shadow-lg transition-all active:scale-95 ${theme === 'kids' ? 'bg-blue-500 hover:bg-blue-600 shadow-blue-500/20' : 'bg-forest-deep hover:shadow-forest/20'}`}
                disabled={isLoading}
              >
                {isLoading ? "Creating account..." : "Sign Up"}
              </Button>

              {/* 
              <div className="relative w-full py-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border/50"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-muted-foreground font-bold tracking-widest">Or sign up with</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 w-full">
                <Button type="button" variant="outline" className="h-12 rounded-xl border-border/50 gap-2">
                  <Globe className="h-4 w-4" /> Google
                </Button>
                <Button type="button" variant="outline" className="h-12 rounded-xl border-border/50 gap-2">
                  <Github className="h-4 w-4" /> GitHub
                </Button>
              </div>
              */}
            </CardFooter>
          </form>
        </Card>

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link to="/login" search={{ redirect, theme }} className="font-bold text-primary hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
