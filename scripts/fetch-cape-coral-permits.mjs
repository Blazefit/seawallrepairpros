#!/usr/bin/env node
// Snapshot Cape Coral marine-permit counts so the site build does not call the API.
// Sources: City of Cape Coral ArcGIS OpenData_Table (no login).

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const service = 'https://services1.arcgis.com/MZl3VrkZJOk1VhY4/arcgis/rest/services/OpenData_Table/FeatureServer';
const contractorLayer = `${service}/6`;
const permitsLayer = `${service}/11`;
const day = 86400000;

function norm(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/\b(d\/b\/a|dba)\b/g, ' ')
    .replace(/\b(incorporated|inc|l\.l\.c|llc|corp|corporation|co|company|ltd|limited|the)\b/g, ' ')
    .replace(/\band\b/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  const body = await response.json();
  if (body.error) throw new Error(JSON.stringify(body.error));
  return body;
}

async function query(layer, params) {
  const url = new URL(`${layer}/query`);
  url.searchParams.set('f', 'json');
  url.searchParams.set('returnGeometry', 'false');
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value));
  return getJson(url);
}

async function queryAll(layer, params) {
  const features = [];
  let offset = 0;
  for (;;) {
    const body = await query(layer, { ...params, resultOffset: offset, resultRecordCount: 2000 });
    const batch = body.features || [];
    features.push(...batch);
    if (!body.exceededTransferLimit || batch.length === 0) break;
    offset += batch.length;
  }
  return features;
}

async function countOnly(layer, where) {
  const body = await query(layer, { where, returnCountOnly: true });
  return body.count;
}

const fetchedAt = new Date();
const fetched = fetchedAt.toISOString().slice(0, 10);
const endExclusive = Date.UTC(fetchedAt.getUTCFullYear(), fetchedAt.getUTCMonth(), fetchedAt.getUTCDate()) + day;
const startInclusive = endExclusive - 365 * day;
const issuedFrom = new Date(startInclusive).toISOString().slice(0, 10);
const issuedThrough = new Date(endExclusive - day).toISOString().slice(0, 10);

const stamp = ms => new Date(ms).toISOString().slice(0, 19).replace('T', ' ');
const issued = `Permit_Type = 'Marine Improvement' AND issuedate >= timestamp '${stamp(startInclusive)}' AND issuedate < timestamp '${stamp(endExclusive)}'`;
const countedWhere = `${issued} AND (permit_status <> 'Void' OR permit_status IS NULL) AND Company_Name IS NOT NULL AND Company_Name <> ''`;

const [contractorMeta, permitMeta, contractorRows, groups, bounds, omittedVoid, omittedNoCompany] = await Promise.all([
  getJson(`${contractorLayer}?f=json`),
  getJson(`${permitsLayer}?f=json`),
  queryAll(contractorLayer, {
    where: "PermitType = 'Marine Improvement'",
    outFields: 'COMPANY,CONTRACTOR_NAME,PermitType,COUNT_PAST_365DAYS',
    orderByFields: 'COUNT_PAST_365DAYS DESC'
  }),
  queryAll(permitsLayer, {
    where: countedWhere,
    groupByFieldsForStatistics: 'Company_Name',
    outStatistics: JSON.stringify([{ statisticType: 'count', onStatisticField: 'objectid', outStatisticFieldName: 'permit_count' }])
  }),
  query(permitsLayer, {
    where: countedWhere,
    outStatistics: JSON.stringify([
      { statisticType: 'count', onStatisticField: 'objectid', outStatisticFieldName: 'permit_count' },
      { statisticType: 'min', onStatisticField: 'issuedate', outStatisticFieldName: 'earliest' },
      { statisticType: 'max', onStatisticField: 'issuedate', outStatisticFieldName: 'latest' }
    ])
  }),
  countOnly(permitsLayer, `${issued} AND permit_status = 'Void'`),
  countOnly(permitsLayer, `${issued} AND (permit_status <> 'Void' OR permit_status IS NULL) AND (Company_Name IS NULL OR Company_Name = '')`)
]);

const peopleByCompany = new Map();
for (const row of contractorRows) {
  const attrs = row.attributes || {};
  const company = String(attrs.COMPANY || '').trim();
  if (!company) continue;
  const key = norm(company);
  if (!peopleByCompany.has(key)) peopleByCompany.set(key, new Set());
  const person = String(attrs.CONTRACTOR_NAME || '').trim();
  if (person) peopleByCompany.get(key).add(person);
}

const listings = JSON.parse(fs.readFileSync(path.join(root, 'listings.json'), 'utf8'));
const byName = new Map();
for (const listing of listings) {
  const key = norm(listing.name);
  if (!key) continue;
  if (!byName.has(key)) byName.set(key, []);
  byName.get(key).push(listing);
}

function listingFor(company) {
  const hits = byName.get(norm(company)) || [];
  if (hits.length === 1) return hits[0];
  const local = hits.filter(listing => listing.city === 'Cape Coral' && listing.state === 'FL');
  if (local.length === 1) return local[0];
  return null;
}

const counts = new Map();
for (const row of groups) {
  const attrs = row.attributes || {};
  const company = String(attrs.Company_Name || attrs.COMPANY_NAME || '').trim();
  const count = Number(attrs.permit_count ?? attrs.PERMIT_COUNT);
  if (!company || !Number.isFinite(count)) continue;
  counts.set(company, (counts.get(company) || 0) + count);
}

const contractors = [...counts.entries()]
  .map(([company, count]) => {
    const people = [...(peopleByCompany.get(norm(company)) || [])];
    const listing = listingFor(company);
    return {
      company,
      count,
      contractor: people.length === 1 ? people[0] : null,
      listingId: listing ? listing.id : null,
      listingName: listing ? listing.name : null
    };
  })
  .sort((a, b) => b.count - a.count || a.company.localeCompare(b.company));

const bound = bounds.features && bounds.features[0] && bounds.features[0].attributes;
if (!bound || !Number.isFinite(Number(bound.permit_count))) {
  throw new Error('Building Permits query did not return a count');
}

const snapshot = {
  fetched,
  permitType: 'Marine Improvement',
  issuedFrom,
  issuedThrough,
  earliestIssued: new Date(bound.earliest).toISOString(),
  latestIssued: new Date(bound.latest).toISOString(),
  earliestIssuedDate: new Date(bound.earliest).toISOString().slice(0, 10),
  latestIssuedDate: new Date(bound.latest).toISOString().slice(0, 10),
  cityDataLastEdit: {
    contractorByPType: new Date(contractorMeta.editingInfo.dataLastEditDate).toISOString().slice(0, 10),
    buildingPermits: new Date(permitMeta.editingInfo.dataLastEditDate).toISOString().slice(0, 10)
  },
  sources: [
    { name: 'Contractor_By_PType', url: contractorLayer },
    { name: 'Building Permits', url: permitsLayer }
  ],
  totalPermits: Number(bound.permit_count),
  omittedVoid: omittedVoid,
  omittedNoCompany: omittedNoCompany,
  contractors
};

if (contractors.length < 25 || snapshot.totalPermits < 1) {
  throw new Error(`Unexpected permit snapshot: ${contractors.length} companies, ${snapshot.totalPermits} permits`);
}

const outPath = path.join(root, 'src/_data/capeCoralPermits.json');
fs.writeFileSync(outPath, JSON.stringify(snapshot, null, 2) + '\n');

const linked = contractors.filter(row => row.listingId).length;
console.log(`Wrote ${contractors.length} companies, ${snapshot.totalPermits} permits, ${linked} listing matches`);
console.log(`Window ${issuedFrom} through ${issuedThrough}; latest issue ${snapshot.latestIssued}`);
console.log('Top 5:');
for (const row of contractors.slice(0, 5)) {
  console.log(`  ${row.count}  ${row.company}${row.listingId ? '  -> ' + row.listingId : ''}`);
}
