import { AuthGate } from "@/components/auth/AuthGate";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      <AuthGate />
    </main>
  );
}