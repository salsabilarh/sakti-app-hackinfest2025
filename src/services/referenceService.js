/**
 * services/referenceService.js
 * Data master: unit kerja, portfolio, sub portfolio, sektor, sub sektor.
 */

import apiClient from './apiClient';

/** @returns {Promise<object[]>} Semua unit kerja (endpoint publik) */
export async function getUnits() {
  const { data } = await apiClient.get('/units');
  return data.data;
}

/** @returns {Promise<object[]>} Portfolio beserta sub_portfolios */
export async function getPortfolios() {
  const { data } = await apiClient.get('/portfolios');
  return data.data;
}

/** @returns {Promise<object[]>} Sektor beserta sub_sectors */
export async function getSectors() {
  const { data } = await apiClient.get('/sectors');
  return data.data;
}

export async function createPortfolio({ name }) {
  const { data } = await apiClient.post('/portfolios', { name });
  return data.data;
}

export async function createSubPortfolio(portfolioId, { name, code }) {
  const { data } = await apiClient.post(`/portfolios/${portfolioId}/sub-portfolios`, { name, code });
  return data.data;
}

export async function createSector({ name, code }) {
  const { data } = await apiClient.post('/sectors', { name, code });
  return data.data;
}

export async function createSubSector(sectorId, { name, code }) {
  const { data } = await apiClient.post(`/sectors/${sectorId}/sub-sectors`, { name, code });
  return data.data;
}
