"use client";

/**
 * Admin Catalog List page — data table with search + pagination.
 * Story 2.1, AC #5.
 */
import { useState, useRef, useCallback } from "react";
import Link from "next/link";
import { api } from "~/trpc/react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Badge } from "~/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";

export default function AdminCatalogPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { data, isLoading } = api.catalog.list.useQuery({
    page,
    perPage: 25,
    search: search || undefined,
  });

  const utils = api.useUtils();
  const deleteMutation = api.catalog.delete.useMutation({
    onSuccess: () => utils.catalog.list.invalidate(),
  });

  // Debounced search — cancels previous timeout on each keystroke
  const handleSearchChange = useCallback((value: string) => {
    setSearchInput(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setSearch(value);
      setPage(1);
    }, 300);
  }, []);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Каталог ароматів</h1>
        <Link href="/admin/catalog/new">
          <Button>Додати аромат</Button>
        </Link>
      </div>

      {/* Search */}
      <div className="mb-4">
        <Input
          placeholder="Пошук за назвою або брендом..."
          value={searchInput}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="max-w-md"
        />
      </div>

      {/* Table */}
      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Назва</TableHead>
              <TableHead>Бренд</TableHead>
              <TableHead>Концентрація</TableHead>
              <TableHead>Стать</TableHead>
              <TableHead>Рік</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead className="text-right">Дії</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="py-8 text-center text-gray-500">
                  Завантаження...
                </TableCell>
              </TableRow>
            ) : data?.items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-8 text-center text-gray-500">
                  Ароматів не знайдено
                </TableCell>
              </TableRow>
            ) : (
              data?.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.name}</TableCell>
                  <TableCell>{item.brand}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{item.concentration}</Badge>
                  </TableCell>
                  <TableCell>{item.gender}</TableCell>
                  <TableCell>{item.year ?? "—"}</TableCell>
                  <TableCell className="max-w-[200px] truncate text-xs text-gray-500">
                    {item.slug}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Link href={`/admin/catalog/${item.id}/edit`}>
                        <Button variant="outline" size="sm">
                          Редагувати
                        </Button>
                      </Link>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          if (confirm("Видалити цей аромат?")) {
                            deleteMutation.mutate({ id: item.id });
                          }
                        }}
                      >
                        Видалити
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Сторінка {data.page} з {data.totalPages} ({data.total} записів)
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Назад
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= data.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Далі
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
