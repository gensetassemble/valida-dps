import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable } from "@/components/ui/data-table";
import { Card } from "@/components/ui/card";
import {
  hasPermission,
  canManageEmployeeDirectory,
  canReadEmployeeArchive,
} from "@/lib/auth/permissions";
import { EmployeeStatusPanel } from "@/features/workflows/employee-status-panel";
import { DirectoryActionsDialog } from "./directory-actions-dialog";
import { CurrentExportLink } from "@/features/operations/current-export-link";
import { DemographicImportButton } from "@/features/demographics/import-button";
import { DemographicPanel } from "@/features/demographics/panel";
import { getEntity } from "./registry";
import {
  entityContext,
  getRecord,
  referenceLabels,
  listRecords,
  masterClient,
  type QueryParams,
} from "./server";
export async function MasterTable({
  entity: key,
  params,
  parent,
}: {
  entity: string;
  params: QueryParams;
  parent?: { field: string; id: string };
}) {
  const context = await entityContext(key, params.branch);
  const hideFilters =
    !!parent && (key === "kompetensi-personil" || key === "riwayat-kalibrasi");
  const data = await listRecords(
    context.entity,
    context.branch,
    {
      ...(hideFilters
        ? { branch: context.branch, sort: params.sort, dir: params.dir }
        : params),
      page: "1",
    },
    parent,
  );
  return (
    <DataTable
      key={`${key}:${context.branch}:${parent?.id || ""}`}
      entity={context.entity}
      branch={context.branch}
      data={data}
      canWrite={context.canWrite}
      userId={context.user.id}
      isAdmin={hasPermission(context.scopes, context.branch, ["admin"])}
      canManagePasswords={context.scopes.some(
        (s) =>
          s.branch_code === context.branch && s.role_code === "super_admin",
      )}
      canDeleteEquipment={context.scopes.some(s => s.branch_code === context.branch && ["super_admin", "equipment_manager", "coordinator"].includes(s.role_code))}
      parent={parent}
      hideFilters={hideFilters}
      canManageDirectory={canManageEmployeeDirectory(
        context.scopes,
        context.branch,
      )}
    />
  );
}
export async function MasterPage({
  entity: key,
  params,
}: {
  entity: string;
  params: QueryParams;
}) {
  let context;
  try {
    context = await entityContext(key, params.branch);
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.startsWith("Anda tidak memiliki")
    )
      return (
        <Card className="p-6">
          <PageHeader
            title="Akses ditolak"
            description="Peran Anda tidak memiliki kewenangan pada data dan cabang yang diminta."
          />
          <Link
            href="/dashboard"
            className="text-sm font-semibold text-primary-hover underline"
          >
            Kembali ke dashboard
          </Link>
        </Card>
      );
    throw error;
  }
  const { entity, branch } = context;
  const canReadArchive = canReadEmployeeArchive(context.scopes, branch);
  if (key === "pegawai" && params.archived === "true" && !canReadArchive)
    return (
      <Card className="p-6">
        <PageHeader
          title="Akses ditolak"
          description="Arsip direktori hanya tersedia untuk Super Admin, HRGA, dan QSHE pada cabang ini."
        />
      </Card>
    );
  return (
    <>
      <PageHeader
        title={
          key === "pegawai" && params.archived === "true"
            ? "Arsip Pegawai"
            : entity.title
        }
        description={entity.description}
        eyebrow={`Data cabang ${branch}`}
        actions={key === "pegawai" && canManageEmployeeDirectory(context.scopes, branch)
          ? <div className="flex flex-wrap gap-2"><DemographicImportButton branch={branch}/><CurrentExportLink entity="pegawai" branch={branch} /></div> : undefined}
      />
      {key === "pegawai" && canReadArchive && (
        <div className="mt-4 flex gap-2 text-sm">
          <Link
            className="rounded-lg border border-border bg-white px-3 py-2 underline"
            href={`${entity.path}?branch=${branch}`}
          >
            Direktori
          </Link>
          <Link
            className="rounded-lg border border-border bg-white px-3 py-2 underline"
            href={`${entity.path}?branch=${branch}&archived=true`}
          >
            Arsip pegawai
          </Link>
        </div>
      )}
      <MasterTable entity={key} params={params} />
    </>
  );
}
export async function DetailPage({
  entity: key,
  id,
  params,
  child,
  field,
}: {
  entity: string;
  id: string;
  params: QueryParams;
  child: string;
  field: string;
}) {
  if (!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(id)) notFound();
  const { entity, branch, scopes, profile } = await entityContext(
    key,
    params.branch,
  );
  if (key === "pegawai") {
    const db = await masterClient();
    const { data } = await db
      .from("employee_directory")
      .select("merged_into_employee_id")
      .eq("id", id)
      .eq("branch_code", branch)
      .maybeSingle();
    if (data?.merged_into_employee_id)
      redirect(
        `/master-data/pegawai/${data.merged_into_employee_id}?branch=${branch}`,
      );
  }
  const canManageDirectory = canManageEmployeeDirectory(scopes, branch);
  const record = await getRecord(
    key === "pegawai" && canReadEmployeeArchive(scopes, branch)
      ? { ...entity, readTable: entity.table }
      : entity,
    branch,
    id,
  );
  if (!record) notFound();
  const labels = await referenceLabels(entity, branch, record);
  return (
    <>
      <Link
        href={`${entity.path}?branch=${branch}`}
        className="mb-4 inline-block text-xs font-semibold text-primary-hover hover:underline"
      >
        ← Kembali ke {entity.title.toLowerCase()}
      </Link>
      <PageHeader
        title={String(record[entity.labelKey] || entity.singular)}
        description={entity.description}
        eyebrow={`Detail cabang ${branch}`}
      />
      {key === "pegawai" && canManageDirectory && (
        <div className="mb-4 space-y-3">
          {record.archived_at ? (
            <p className="rounded-lg bg-amber-50 p-3 text-sm">
              Entri berada di Arsip. Sertifikat dan riwayat tetap tersimpan.
            </p>
          ) : null}
          <DirectoryActionsDialog row={record} branch={branch} />
        </div>
      )}
      <Card className="valida-detail-grid mb-6 grid gap-4 p-5 sm:grid-cols-2">
        {entity.columns.map((column) => (
          <div key={column}>
            <p className="text-[11px] text-muted-foreground">
              {entity.fields.find((field) => field.key === column)?.label ||
                column}
            </p>
            <p className="mt-1 whitespace-pre-wrap break-words text-sm font-semibold [overflow-wrap:anywhere]">
              {column === "npp" && !record[column]
                ? "Non-NPP"
                : labels[column] ||
                  entity.fields
                    .find((f) => f.key === column)
                    ?.options?.find((o) => o.value === record[column])?.label ||
                  (typeof record[column] === "boolean"
                    ? record[column]
                      ? "Aktif"
                      : "Nonaktif"
                    : String(record[column] ?? "—"))}
            </p>
          </div>
        ))}
      </Card>
      {key === "pegawai" && canManageDirectory && <DemographicPanel branch={branch} employee={id}/>}
      {key === "pegawai" &&
        hasPermission(scopes, branch, ["admin", "hrga", "qshe"]) && (
          <EmployeeStatusPanel
            branch={branch}
            row={record}
            own={profile.employee_id === id}
            canWrite={hasPermission(scopes, branch, ["admin", "hrga"])}
          />
        )}
      {key === "pegawai" &&
        hasPermission(
          scopes,
          branch,
          getEntity("kompetensi-personil")!.readRoles,
        ) && (
          <MasterTable
            entity="kompetensi-personil"
            params={{ branch }}
            parent={{ field: "employee_id", id }}
          />
        )}
      {!(key === "pegawai" && child === "penugasan") && (
        <MasterTable
          entity={child}
          params={{ ...params, branch }}
          parent={{ field, id }}
        />
      )}
    </>
  );
}
