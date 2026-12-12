import type { Metadata } from "next";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { getCategories } from "@/lib/queries";
import { Card, PageHeader, PageShell, Skeleton } from "@/components/ui";
import { ServiceForm } from "./ServiceForm";

export const metadata: Metadata = { title: "Tawarkan Jasa — Kelar.in" };

export default function NewServicePage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-2xl">
        <PageHeader
          title="Tawarkan Jasa Baru"
          subtitle="Pasang jasa siap pesan di katalog agar client bisa langsung memesan."
        />
        <Card>
          <Suspense fallback={<Skeleton rows={4} />}>
            <NewServiceForm />
          </Suspense>
        </Card>
      </div>
    </PageShell>
  );
}

async function NewServiceForm() {
  await requireRole("FREELANCER");
  const categories = await getCategories();
  return <ServiceForm categories={categories} />;
}
