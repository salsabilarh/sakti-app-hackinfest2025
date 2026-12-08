/**
 * hooks/usePaginatedList.js
 * State standar untuk tabel berpaginasi di sisi server: data, halaman aktif,
 * status loading, dan muat ulang. Halaman kembali ke 1 setiap kali filter berubah.
 *
 * @example
 * const list = usePaginatedList(getUsers, { filters: { search, role }, errorTitle: 'Gagal memuat pengguna' });
 * <DataTable rows={list.items} loading={list.loading} pagination={list.pagination} onPageChange={list.setPage} />
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { PAGINATION } from '@/constants';
import { getErrorMessage } from '@/utils/errors';
import { EMPTY_PAGINATION } from '@/services/pagination';

/** Buang filter kosong agar tidak dikirim sebagai query string. */
function compactFilters(filters) {
  return Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== '' && value !== null && value !== undefined)
  );
}

/**
 * @param {(params: object) => Promise<{items: object[], pagination: object}>} fetchPage
 * @param {{ filters?: object, pageSize?: number, errorTitle?: string }} [options]
 */
export function usePaginatedList(fetchPage, { filters = {}, pageSize = PAGINATION.DEFAULT_LIMIT, errorTitle = 'Gagal memuat data' } = {}) {
  const { toast } = useToast();
  const filterKey = JSON.stringify(compactFilters(filters));
  // Halaman disimpan bersama kunci filter: saat filter berubah, halaman langsung
  // dianggap 1 tanpa render/request tambahan.
  const [pageState, setPageState] = useState({ filterKey, page: 1 });
  const page = pageState.filterKey === filterKey ? pageState.page : 1;
  const setPage = useCallback((next) => setPageState({ filterKey, page: next }), [filterKey]);

  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(EMPTY_PAGINATION);
  const [loading, setLoading] = useState(true);

  const params = useMemo(
    () => ({ ...JSON.parse(filterKey), page, limit: pageSize }),
    [filterKey, page, pageSize]
  );

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchPage(params);
      setItems(result.items);
      setPagination(result.pagination);
    } catch (error) {
      toast({ title: errorTitle, description: getErrorMessage(error), variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [fetchPage, params, errorTitle, toast]);

  useEffect(() => { reload(); }, [reload]);

  return { items, setItems, pagination, page, setPage, loading, reload };
}
