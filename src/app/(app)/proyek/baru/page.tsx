import type { Metadata } from "next";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { getCategories } from "@/lib/queries";
import { Card, PageHeader, PageShell, Skeleton } from "@/components/ui";
import { ProjectForm } from "./ProjectForm";

export const metadata: Metadata = { title: "Posting Proyek — Kelar.in" };

export default function NewProjectPage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-2xl">
        <PageHeader
          title="Posting Kebutuhan Proyek"
          subtitle="Jelaskan kebutuhanmu, freelancer akan mengajukan penawaran harga."
        />
        <Card>
          <Suspense fallback={<Skeleton rows={4} />}>
            <NewProjectForm />
          </Suspense>
        </Card>
      </div>
    </PageShell>
  );
}

async function NewProjectForm() {
  await requireRole("CLIENT");
  const categories = await getCategories();
  return <ProjectForm categories={categories} />;
}
