import type { Metadata } from "next";
import { Suspense } from "react";
import { getCategories } from "@/lib/queries";
import { Card, PageHeader, PageShell, Skeleton } from "@/components/ui";
import { RoleGate } from "@/components/RoleGate";
import { ProjectForm } from "./ProjectForm";

export const metadata: Metadata = { title: "Posting Proyek — Kelar.in" };

export default function NewProjectPage() {
  return (
    <PageShell>
      {/* Nothing of the page is shown until the role is verified. */}
      <Suspense fallback={<Skeleton rows={4} />}>
        <RoleGate roles={["CLIENT"]} loginNext="/proyek/baru">
          <div className="mx-auto max-w-2xl">
            <PageHeader
              title="Posting Kebutuhan Proyek"
              subtitle="Jelaskan kebutuhanmu, freelancer akan mengajukan penawaran harga."
            />
            <Card>
              <NewProjectForm />
            </Card>
          </div>
        </RoleGate>
      </Suspense>
    </PageShell>
  );
}

async function NewProjectForm() {
  const categories = await getCategories();
  return <ProjectForm categories={categories} />;
}
