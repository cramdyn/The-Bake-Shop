import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Lock } from "lucide-react";
import { IosCard, IosInput, IosButton, IosPageTransition } from "@/components/ui/ios";
import { useLogin } from "@workspace/api-client-react";
import { useAdmin } from "@/store/use-store";

export default function Login() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { mutate, isPending } = useLogin();
  const { login } = useAdmin();
  const [, navigate] = useLocation();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    
    mutate({ data: { password } }, {
      onSuccess: (data) => {
        if (data.ok) {
          login();
          navigate("/admin/orders");
        }
      },
      onError: (err: any) => {
        setError(err?.data?.error || "Invalid password. Try again.");
      }
    });
  };

  return (
    <IosPageTransition className="flex flex-col items-center justify-center min-h-screen p-6 bg-[#F2F2F7]">
      <IosCard className="w-full max-w-sm p-8 flex flex-col items-center shadow-lg">
        <div className="w-16 h-16 bg-[#0071E3]/10 rounded-full flex items-center justify-center mb-6 text-[#0071E3]">
          <Lock className="w-8 h-8" />
        </div>
        
        <h1 className="text-2xl font-bold mb-6 text-center">Admin Access</h1>
        
        <form onSubmit={handleLogin} className="w-full space-y-4">
          <IosInput
            type="password"
            placeholder="Enter admin password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError("");
            }}
          />
          {error && <p className="text-sm text-red-500 text-center font-medium">{error}</p>}
          
          <IosButton type="submit" className="w-full" disabled={isPending}>
            {isPending ? "Verifying..." : "Sign In"}
          </IosButton>
        </form>
      </IosCard>

      <Link href="/" className="mt-8 text-[#6E6E73] font-medium text-[15px] hover:text-[#1D1D1F] transition-colors">
        ← Back to ordering page
      </Link>
    </IosPageTransition>
  );
}
