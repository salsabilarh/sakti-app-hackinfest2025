/**
 * features/jasa/hooks/useServiceFormOptions.js
 *
 * Memuat data master untuk form layanan (portfolio, sektor, unit SBU) dan
 * menyediakan aksi untuk menambah data master langsung dari form.
 * Data baru disisipkan ke state lokal sehingga tidak perlu fetch ulang.
 */

import { useCallback, useEffect, useState } from 'react';
import * as referenceService from '@/services/referenceService';
import { getErrorMessage } from '@/utils/errors';

const SBU_UNIT_TYPE = 'sbu';

export function useServiceFormOptions() {
  const [portfolios, setPortfolios] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [sbuUnits, setSbuUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([referenceService.getPortfolios(), referenceService.getSectors(), referenceService.getUnits()])
      .then(([portfolioList, sectorList, unitList]) => {
        if (cancelled) return;
        setPortfolios(portfolioList);
        setSectors(sectorList);
        setSbuUnits(unitList.filter((unit) => unit.type === SBU_UNIT_TYPE));
      })
      .catch((err) => !cancelled && setError(getErrorMessage(err, 'Gagal memuat data master.')))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, []);

  const addPortfolio = useCallback(async (values) => {
    const created = await referenceService.createPortfolio(values);
    setPortfolios((prev) => [...prev, { ...created, sub_portfolios: [] }]);
    return created;
  }, []);

  const addSubPortfolio = useCallback(async (portfolioId, values) => {
    const created = await referenceService.createSubPortfolio(portfolioId, values);
    setPortfolios((prev) => prev.map((portfolio) => (portfolio.id === portfolioId
      ? { ...portfolio, sub_portfolios: [...(portfolio.sub_portfolios ?? []), created] }
      : portfolio)));
    return created;
  }, []);

  const addSector = useCallback(async (values) => {
    const created = await referenceService.createSector(values);
    setSectors((prev) => [...prev, { ...created, sub_sectors: [] }]);
    return created;
  }, []);

  const addSubSector = useCallback(async (sectorId, values) => {
    const created = await referenceService.createSubSector(sectorId, values);
    setSectors((prev) => prev.map((sector) => (sector.id === sectorId
      ? { ...sector, sub_sectors: [...(sector.sub_sectors ?? []), created] }
      : sector)));
    return created;
  }, []);

  return { portfolios, sectors, sbuUnits, loading, error, addPortfolio, addSubPortfolio, addSector, addSubSector };
}
