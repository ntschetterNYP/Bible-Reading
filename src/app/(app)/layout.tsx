import { AppProvider } from "@/components/app-provider";
import { Nav } from "@/components/nav";
import { Onboarding } from "@/components/onboarding";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider onboarding={<Onboarding />}>
      <main className="mx-auto max-w-2xl px-4 pb-28 pt-8 sm:pt-12">{children}</main>
      <Nav />
    </AppProvider>
  );
}
