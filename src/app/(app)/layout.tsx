import { AppNav } from "@/components/AppNav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-full bg-zinc-950 text-zinc-100">
      <AppNav />
      <main className="mx-auto max-w-lg px-4 py-6 pb-[max(6rem,env(safe-area-inset-bottom))]">
        {children}
      </main>
    </div>
  );
}
