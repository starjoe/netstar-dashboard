import ButtonGroup from "@components/ButtonGroup";
import { Table } from "@tanstack/react-table";
import { cn } from "@utils/helpers";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { useLocale } from "@/i18n/locale";

export const pageSizeOptions = [25, 50, 100, 250, 500];

export const defaultPageSize = 25;

/**
 * A saved page size that is no longer offered, like an old 10 or 1000,
 * moves to the closest option.
 * A table's own initial size stays, even off the list:
 * some show every row at once by passing their row count.
 */
export function normalizePageSize(size: number, initialSize: number): number {
  if (size === initialSize || pageSizeOptions.includes(size)) return size;
  return pageSizeOptions.reduce((closest, option) =>
    Math.abs(option - size) < Math.abs(closest - size) ? option : closest,
  );
}

interface DataTablePaginationProps<TData> {
  table: Table<TData>;
  text?: string;
  paginationPadding?: string;
  totalRecords?: number;
}

export function DataTablePagination<TData>({
  table,
  text = "rows",
  paginationPadding = "px-8 py-8",
  totalRecords,
}: DataTablePaginationProps<TData>) {
  const { t, rich } = useLocale();
  const rowsPerPage = table.getState().pagination.pageSize;
  const currentPage = table.getState().pagination.pageIndex + 1;
  const pageCount = table.getPageCount();

  const totalRows =
    totalRecords !== undefined
      ? totalRecords
      : table.getFilteredRowModel().rows.length;

  const showingFrom = totalRows === 0 ? 0 : (currentPage - 1) * rowsPerPage + 1;
  const showingTo = Math.min(currentPage * rowsPerPage, totalRows);

  return (
    pageCount > 1 && (
      <div
        className={cn("flex items-center justify-between", paginationPadding)}
      >
        <div className="text-nb-gray-400">
          {rich("Showing {range} of {total} {items}", {
            range: (
              <span className={"font-medium text-nb-gray-100 dark:text-white"}>
                {t("{from} to {to}", { from: showingFrom, to: showingTo })}
              </span>
            ),
            total: (
              <span className={"font-medium text-nb-gray-100 dark:text-white"}>
                {totalRows}
              </span>
            ),
            items: t(text),
          })}
        </div>
        {pageCount > 1 && (
          <div className={"flex items-center gap-3"}>
            <div className="flex items-center space-x-2">
              <ButtonGroup>
                <ButtonGroup.Button
                  onClick={() => table.setPageIndex(0)}
                  disabled={!table.getCanPreviousPage()}
                  aria-label={t("First page")}
                >
                  <ChevronsLeft size={16} />
                </ButtonGroup.Button>
                <ButtonGroup.Button
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                  aria-label={t("Previous page")}
                >
                  <ChevronLeft size={18} />
                </ButtonGroup.Button>
                <ButtonGroup.Button>
                  <div>
                    {t("{current} of {total}", {
                      current: currentPage,
                      total: pageCount,
                    })}
                  </div>
                </ButtonGroup.Button>
                <ButtonGroup.Button
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                  aria-label={t("Next page")}
                >
                  <ChevronRight size={18} />
                </ButtonGroup.Button>
                <ButtonGroup.Button
                  onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                  disabled={!table.getCanNextPage()}
                  aria-label={t("Last page")}
                >
                  <ChevronsRight size={18} />
                </ButtonGroup.Button>
              </ButtonGroup>
            </div>
          </div>
        )}
      </div>
    )
  );
}
