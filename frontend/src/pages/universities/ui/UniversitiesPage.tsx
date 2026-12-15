import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Filter, GraduationCap, SearchX, AlertCircle } from "lucide-react";
import {
  fetchUniversityById,
  fetchUniversityPage,
  universityPartnersQueryOptions,
  formatDateTime,
  statusVariant,
  type UniversitySummary,
} from "@/shared/api";
import {
  Badge,
  Button,
  Combobox,
  DataTable,
  DirectoryFilterBar,
  EmptyState,
  FilterChip,
  RecordDrawer,
  SearchBar,
  TableSkeleton,
  drawerLinkClass,
  type DataTableColumn,
} from "@/shared/ui";
import { UniversityDelete, UniversityUpdate } from "@/pages/universities/ui/UniversityEditors";
import { useDebouncedValue, useFilteredPage } from "@/shared/lib";

const PAGE_SIZE = 18;

function partnerName(university: UniversitySummary): string {
  return (
    university.created_by_enterprise_name?.trim() ||
    (!university.created_by_enterprise_id && university.is_asterconsult
      ? "Asterconsult"
      : "")
  );
}

export function UniversitiesPage() {
  const [query, setQuery] = useState("");
  const [partnerQuery, setPartnerQuery] = useState("");
  const [asterconsultOnly, setAsterconsultOnly] = useState(false);
  const [selected, setSelected] = useState<UniversitySummary | null>(null);
  // Search and partner filtering run in the API, so wait for typing to pause
  // instead of sending a request on every keystroke.
  const search = useDebouncedValue(query.trim());
  const partner = useDebouncedValue(partnerQuery.trim());
  const [page, setPage] = useFilteredPage(
    `${search.toLocaleLowerCase()}\u0000${partner.toLocaleLowerCase()}\u0000${asterconsultOnly}`,
  );

  // Only the visible page is requested; nothing beyond it is downloaded.
  const universitiesQuery = useQuery({
    queryKey: [
      "management-universities",
      page,
      search.toLocaleLowerCase(),
      partner.toLocaleLowerCase(),
      asterconsultOnly,
    ],
    queryFn: ({ signal }) =>
      fetchUniversityPage(
        {
          page,
          pageSize: PAGE_SIZE,
          q: search,
          partner,
          isAsterconsult: asterconsultOnly || undefined,
        },
        signal,
      ),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
  // Suggestions are requested only once the person focuses the filter.
  const [partnerFocused, setPartnerFocused] = useState(false);
  const partnersQuery = useQuery({
    ...universityPartnersQueryOptions,
    enabled: partnerFocused,
  });
  const partnerOptions = partnersQuery.data ?? [];

  const pageItems = universitiesQuery.data?.items ?? [];
  const total = universitiesQuery.data?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const recordQuery = useQuery({
    queryKey: ["management-university", selected?.id],
    queryFn: ({ signal }) => fetchUniversityById(selected?.id ?? "", signal),
    enabled: Boolean(selected),
  });
  const selectedIndex = selected
    ? pageItems.findIndex((item) => item.id === selected.id)
    : -1;
  const previous = selectedIndex > 0 ? pageItems[selectedIndex - 1] : undefined;
  const next =
    selectedIndex >= 0 && selectedIndex < pageItems.length - 1
      ? pageItems[selectedIndex + 1]
      : undefined;

  const errorMessage =
    universitiesQuery.error instanceof Error
      ? universitiesQuery.error.message
      : "The university list could not be loaded.";
  const hasActiveFilters = Boolean(query.trim() || partnerQuery.trim() || asterconsultOnly);
  const isInitialLoading = universitiesQuery.isPending && !universitiesQuery.isPlaceholderData;

  const clearAllFilters = () => {
    setQuery("");
    setPartnerQuery("");
    setAsterconsultOnly(false);
  };

  const columns: DataTableColumn<UniversitySummary>[] = [
    {
      key: "university",
      header: "University",
      cell: (university) => (
        <>
          <p className="m-0 font-semibold text-slate-900">
            {university.name || "Unnamed university"}
          </p>
          <p className="mb-0 mt-1 text-xs text-slate-500">
            {university.slug || university.id}
          </p>
          <p className="mb-0 mt-1 font-mono text-[11px] text-slate-400">
            Enterprise ID: {university.created_by_enterprise_id || "—"}
          </p>
        </>
      ),
    },
    {
      key: "country",
      header: "Country",
      cell: (university) => {
        const country = university.country_name || university.country_iso;
        return (
          <>
            <span className="font-medium text-slate-700">{country || "—"}</span>
            <p className="m-0 mt-1 text-xs text-slate-400">
              {university.country_iso || "—"}
            </p>
          </>
        );
      },
    },
    {
      key: "partner",
      header: "Partner",
      cell: (university) => {
        const partner = partnerName(university);
        return partner ? (
          <Badge variant="primary" dotColor="#6d28d9">
            {partner}
          </Badge>
        ) : (
          <span className="text-slate-400">—</span>
        );
      },
    },
    {
      key: "updated",
      header: "Updated at",
      className: "whitespace-nowrap tabular-nums text-slate-600",
      cell: (university) => formatDateTime(university.updated_at),
    },
    {
      key: "status",
      header: "Status",
      cell: (university) => (
        <Badge
          variant={statusVariant(university.status)}
          dotColor={
            university.status?.toLowerCase() === "published"
              ? "#059669"
              : undefined
          }
        >
          {university.status || "Unknown"}
        </Badge>
      ),
    },
    {
      key: "action",
      header: "Action",
      align: "right",
      cell: (university) => (
        <span className="inline-flex items-center gap-2">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setSelected(university);
            }}
            aria-label={`View details of ${university.name || "university"}`}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
          >
            View details
          </button>
          <Link
            to="/universities/$id"
            params={{ id: university.id }}
            onClick={(event) => event.stopPropagation()}
            aria-label={`Open ${university.name || "university"} page`}
            title="Open full page"
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 no-underline transition hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
          >
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </span>
      ),
    },
  ];

  return (
    <main
      id="main-content"
      className="flex min-h-0 flex-1 flex-col overflow-hidden bg-slate-50 px-4 py-3 sm:px-6 sm:py-4"
    >
      <div className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col gap-3">
        <div className="flex shrink-0 flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-1 flex items-center gap-2 text-xs font-semibold tracking-wide text-indigo-600">
              <GraduationCap className="h-4 w-4" aria-hidden="true" /> Directory
              management
            </p>
            <h1 className="m-0 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Universities
            </h1>
            <p className="mb-0 mt-1 max-w-2xl text-sm text-slate-500">
              Search and manage university records, partner details, and
              publishing status.
            </p>
          </div>
          <Badge variant="outline" size="md">
            {total.toLocaleString()}{" "}
            {hasActiveFilters ? "matching universities" : "available"}
          </Badge>
        </div>

        <SearchBar
          className="shrink-0"
          query={query}
          onQueryChange={setQuery}
          label="Search universities"
          placeholder="Search by university, slug, country, or partner name"
          clearLabel="Clear university search"
        />
        <DirectoryFilterBar
          ariaLabel="University partner filters"
          actions={
            <>
              <Button
                variant={asterconsultOnly ? "primary" : "outline"}
                size="sm"
                aria-pressed={asterconsultOnly}
                leftIcon={<Filter className="h-3.5 w-3.5" />}
                onClick={() => setAsterconsultOnly((value) => !value)}
              >
                Asterconsult only
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={!hasActiveFilters}
                onClick={clearAllFilters}
              >
                Clear filters
              </Button>
            </>
          }
          footer={
            hasActiveFilters ? (
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                <span className="text-xs font-medium text-slate-500">Active:</span>
                {query.trim() ? (
                  <FilterChip
                    label={`Search: “${query.trim()}”`}
                    removeLabel="Clear search"
                    onRemove={() => setQuery("")}
                  />
                ) : null}
                {partnerQuery.trim() ? (
                  <FilterChip
                    label={`Partner: ${partnerQuery.trim()}`}
                    removeLabel="Clear partner filter"
                    onRemove={() => setPartnerQuery("")}
                  />
                ) : null}
                {asterconsultOnly ? (
                  <FilterChip
                    label="Asterconsult only"
                    removeLabel="Turn off Asterconsult filter"
                    onRemove={() => setAsterconsultOnly(false)}
                  />
                ) : null}
              </div>
            ) : null
          }
        >
          <div className="grid min-w-0 gap-4">
            <div
              className="block text-xs font-medium text-slate-600"
              onFocus={() => setPartnerFocused(true)}
            >
              <label htmlFor="university-partner-filter">Filter by partner</label>
              <Combobox
                id="university-partner-filter"
                value={partnerQuery}
                options={partnerOptions}
                placeholder="Enter a partner name"
                clearLabel="Clear partner filter"
                onChange={setPartnerQuery}
              />
            </div>
          </div>
        </DirectoryFilterBar>

        {isInitialLoading ? (
          <TableSkeleton rows={8} columns={5} label="Loading universities…" />
        ) : universitiesQuery.isError ? (
          <EmptyState
            tone="danger"
            role="alert"
            icon={<AlertCircle className="h-6 w-6" />}
            title="Unable to load universities"
            description={errorMessage}
            action={
              <Button
                variant="secondary"
                onClick={() => void universitiesQuery.refetch()}
              >
                Try again
              </Button>
            }
          />
        ) : pageItems.length === 0 ? (
          <EmptyState
            icon={<SearchX className="h-6 w-6" />}
            title="No universities found"
            description={
              hasActiveFilters
                ? "Try another name, slug, country, or partner, or clear the filters."
                : "There are no university records to show yet."
            }
            action={
              hasActiveFilters ? (
                <Button variant="outline" size="sm" onClick={clearAllFilters}>
                  Clear all filters
                </Button>
              ) : null
            }
          />
        ) : (
          <DataTable
            columns={columns}
            rows={pageItems}
            getRowKey={(university) => university.id}
            minWidth={980}
            ariaLabel="University results"
            hint="Select a row for details"
            page={currentPage}
            pageCount={pageCount}
            onPageChange={setPage}
            onRowClick={setSelected}
            activeRowKey={selected?.id ?? null}
          />
        )}
      </div>

      <RecordDrawer
        open={selected !== null}
        onClose={() => setSelected(null)}
        recordLabel="university"
        eyebrow={
          selected ? (
            <>
              <Badge variant={statusVariant(selected.status)}>
                {selected.status || "Unknown"}
              </Badge>
              {partnerName(selected) ? (
                <Badge variant="primary" dotColor="#6d28d9">
                  {partnerName(selected)}
                </Badge>
              ) : null}
              {typeof selected.updated_version === "number" ? (
                <Badge variant="outline">v{selected.updated_version}</Badge>
              ) : null}
            </>
          ) : null
        }
        title={selected?.name || "University"}
        description={selected?.slug || selected?.id}
        highlights={
          selected
            ? [
                {
                  label: "Country",
                  value: selected.country_name || selected.country_iso,
                },
                { label: "Partner", value: partnerName(selected) },
                {
                  label: "Version",
                  value:
                    typeof (recordQuery.data?.updated_version ?? selected.updated_version) ===
                    "number"
                      ? `v${recordQuery.data?.updated_version ?? selected.updated_version}`
                      : null,
                },
                {
                  label: "Enterprise ID",
                  value: selected.created_by_enterprise_id ? (
                    <code className="break-all font-mono text-xs">
                      {selected.created_by_enterprise_id}
                    </code>
                  ) : null,
                },
                {
                  label: "Updated at",
                  value: formatDateTime(
                    recordQuery.data?.updated_at ?? selected.updated_at,
                  ),
                },
              ]
            : []
        }
        record={recordQuery.data}
        extraViews={
          recordQuery.data
            ? [
                {
                  key: "update",
                  label: "Update",
                  content: <UniversityUpdate university={recordQuery.data} />,
                },
                {
                  key: "delete",
                  label: "Delete",
                  content: (
                    <UniversityDelete
                      university={recordQuery.data}
                      onDeleted={() => setSelected(null)}
                    />
                  ),
                },
              ]
            : []
        }
        isLoading={recordQuery.isPending && selected !== null}
        error={
          recordQuery.isError
            ? recordQuery.error instanceof Error
              ? recordQuery.error.message
              : "Unknown error"
            : null
        }
        onPrevious={previous ? () => setSelected(previous) : undefined}
        onNext={next ? () => setSelected(next) : undefined}
        footer={
          selected ? (
            <Link
              to="/universities/$id"
              params={{ id: selected.id }}
              className={drawerLinkClass.primary}
            >
              Open full page
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : null
        }
      />
    </main>
  );
}
