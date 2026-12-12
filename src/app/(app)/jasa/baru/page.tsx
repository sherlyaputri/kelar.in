import type { Metadata } from "next";
import { Suspense } from "react";
import { getCategories } from "@/lib/queries";
import { Card, PageHeader, PageShell, Skeleton } from "@/components/ui";
import { RoleGate } from "@/components/RoleGate";
import { ServiceForm } from "./ServiceForm";

export const metadata: Metadata = { title: "Tawarkan Jasa — Kelar.in" };

export default function NewServicePage() {
  return (
    <PageShell>
      {/* Nothing of the page is shown until the role is verified. */}
      <Suspense fallback={<Skeleton rows={4} />}>
        <RoleGate roles={["FREELANCER"]} loginNext="/jasa/baru">
          <div className="mx-auto max-w-2xl">
            <PageHeader
              title="Tawarkan Jasa Baru"
              subtitle="Pasang jasa siap pesan di katalog agar client bisa langsung memesan."
            />
            <Card>
              <NewServiceForm />
            </Card>
          </div>
        </RoleGate>
      </Suspense>
    </PageShell>
  );
}

async function NewServiceForm() {
  const categories = await getCategories();
  return <ServiceForm categories={categories} />;
}
