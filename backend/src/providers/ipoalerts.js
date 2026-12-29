/**
 * IPO adapter for ipoalerts.in (implements listIpos and getIpo).
 * Free plan: status=open only, 1 IPO per request, 6 requests/minute, 25/day.
 * Results are cached for 6 hours, in memory AND in a small file, so a server restart (nodemon restarts on every save)
 * does not spend your daily quota.
 * Paid plan: set IPOALERTS_STATUSES=open,upcoming and raise IPOALERTS_LIMIT.
 *
 * Changes from your friend's version (everything else is theirs):
 *   1. The cache is also saved to a file (in the system temp folder, so nodemon does not restart when it is written).
 *   2. Status is normalised (Open / OPEN / Forthcoming -> open / upcoming), because the screens filter on lowercase.
 *   3. Paging no longer depends only on meta.totalPages; it also stops when a page comes back empty.
 *   4. IPOALERTS_BASE_URL can override the address (used for testing only).
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const BASE = process.env.IPOALERTS_BASE_URL || 'https://api.ipoalerts.in/ipos';
const CACHE_FILE = process.env.IPOALERTS_CACHE_FILE || path.join(os.tmpdir(), 'ai-finance-ipoalerts-cache.json');
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 4 refreshes a day x up to 5 requests = 20
const RETRY_AFTER_MS = 10 * 60 * 1000;   // wait after a failure, to save quota
const MAX_REQUESTS = 5;                  // per refresh, under the per-minute limit

const STATUS_MAP = { open: 'open', upcoming: 'upcoming', forthcoming: 'upcoming', closed: 'closed', listed: 'listed' };

function loadDiskCache() {
    try {
        const c = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
        if (Array.isArray(c.list) && Number.isFinite(c.expiresAt)) return c;
    } catch { /* no cache file yet */ }
    return null;
}
function saveDiskCache(c) {
    try { fs.writeFileSync(CACHE_FILE, JSON.stringify(c)); }
    catch (e) { console.warn('ipoalerts: could not save the cache file:', e.message); }
}

let cache = loadDiskCache(); // { list, expiresAt }, survives restarts
let inFlight = null;
let lastFailure = null;      // { error, until }

const httpError = (status, message) => Object.assign(new Error(message), { status });
const todayIst = () => new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
const limitPerRequest = () => Number(process.env.IPOALERTS_LIMIT) || 1;

async function request(status, page) {
    const key = process.env.IPOALERTS_API_KEY;
    if (!key) throw httpError(500, 'IPOALERTS_API_KEY is not set in .env');
    let res;
    try {
        res = await fetch(`${BASE}?status=${encodeURIComponent(status)}&limit=${limitPerRequest()}&page=${page}`, {
            headers: { 'x-api-key': key, Accept: 'application/json' },
            signal: AbortSignal.timeout(15000),
        });
    } catch (e) {
        throw httpError(502, `ipoalerts network error: ${e.message}`);
    }
    if (res.status === 401 || res.status === 403) throw httpError(502, 'ipoalerts rejected the request. Check the key and your plan.');
    if (res.status === 429) throw httpError(503, 'ipoalerts rate limit reached. Try again later.');
    if (!res.ok) throw httpError(502, `ipoalerts error ${res.status}`);
    return res.json();
}

function toShape(d, requestedStatus) {
    if (String(d.type).toUpperCase() === 'DEBT') return null;
    const [low, high = low] = String(d.priceRange || '').replace(/[^0-9.\-]/g, '').split('-').filter(Boolean).map(Number);
    const lotSize = Number(d.minQty);
    if (!high || !lotSize) return null; // without these, the cost checks would be wrong
    const allotment = (d.schedule || []).find((s) => /allotment/i.test(s.event));
    const sub = d.subscription;
    return {
        id: d.slug || d.id,
        name: d.name,
        type: String(d.type).toUpperCase() === 'SME' ? 'sme' : 'mainboard',
        status: STATUS_MAP[String(d.status || '').toLowerCase()] || requestedStatus,
        industry: null,
        openDate: d.startDate || null,
        closeDate: d.endDate || null,
        allotmentDate: allotment ? allotment.date : null,
        listingDate: d.listingDate || null,
        priceBandLow: low,
        priceBandHigh: high,
        lotSize,
        minAmount: Number(d.minAmount) || high * lotSize,
        issueSizeCr: parseFloat(d.issueSize) || null,
        subscription: sub ? { qib: null, nii: null, retail: null, total: sub.timesSubscribed, asOf: String(sub.updatedAt).slice(0, 10) } : null,
        registrar: null,
        asOf: todayIst(),
        dataSource: 'ipoalerts.in',
    };
}

async function refresh() {
    const statuses = (process.env.IPOALERTS_STATUSES || 'open').split(',').map((s) => s.trim()).filter(Boolean);
    const perPage = limitPerRequest();
    const list = [];
    let used = 0;
    for (const status of statuses) {
        let page = 1;
        let totalPages = 1;
        while (page <= totalPages && used < MAX_REQUESTS) {
            const body = await request(status, page);
            used += 1;
            const items = body.ipos || [];
            list.push(...items.map((d) => toShape(d, status)).filter(Boolean));
            const metaPages = Number(body.meta && (body.meta.totalPages ?? body.meta.total_pages ?? body.meta.pages));
            // use the API's page count if it gives one; otherwise keep going while pages come back full
            totalPages = metaPages > 0 ? metaPages : (items.length >= perPage ? page + 1 : page);
            page += 1;
        }
        if (page <= totalPages) console.warn(`ipoalerts: "${status}" list is incomplete (request cap reached)`);
    }
    return list;
}

// Cached data can outlive the bidding window, so close finished issues
const currentStatus = (i) =>
    i.status === 'open' && i.closeDate && i.closeDate < todayIst() ? { ...i, status: 'closed' } : i;

exports.listIpos = async () => {
    if (cache && Date.now() < cache.expiresAt) return cache.list.map(currentStatus);
    if (lastFailure && Date.now() < lastFailure.until) {
        if (cache) return cache.list.map(currentStatus);
        throw lastFailure.error;
    }
    // Concurrent requests share one refresh
    inFlight = inFlight || refresh().finally(() => { inFlight = null; });
    try {
        const list = await inFlight;
        cache = { list, expiresAt: Date.now() + CACHE_TTL_MS };
        saveDiskCache(cache);
        lastFailure = null;
        return list.map(currentStatus);
    } catch (error) {
        console.error('ipoalerts:', error.message);
        lastFailure = { error, until: Date.now() + RETRY_AFTER_MS };
        if (cache) return cache.list.map(currentStatus); // older data, with its asOf date
        throw error;
    }
};

exports.getIpo = async (id) => (await exports.listIpos()).find((i) => i.id === id) || null;
