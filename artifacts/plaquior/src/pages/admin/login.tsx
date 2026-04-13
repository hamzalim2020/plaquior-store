import { useState } from "react";
import { useLocation } from "wouter";
import { useAdminVerify } from "@workspace/api-client-react";
import { setAdminToken } from "@/lib/admin-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const verify = useAdminVerify();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    verify.mutate({ data: { password } }, {
      onSuccess: (data) => {
        if (data.success) {
          setAdminToken(data.token);
          setLocation("/admin/dashboard");
        } else {
          toast({
            title: "Access Denied",
            description: "Invalid password.",
            variant: "destructive"
          });
        }
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Something went wrong.",
          variant: "destructive"
        });
      }
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30">
      <div className="max-w-md w-full mx-4 p-8 bg-card border border-border shadow-sm rounded-lg">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-serif tracking-widest uppercase text-primary mb-2">Plaquior</h1>
          <p className="text-muted-foreground text-sm">Admin Access</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium">Password</label>
            <Input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="rounded-md"
            />
          </div>
          <Button 
            type="submit" 
            className="w-full rounded-md"
            disabled={verify.isPending}
          >
            {verify.isPending ? "Verifying..." : "Login"}
          </Button>
        </form>
      </div>
    </div>
  );
}
