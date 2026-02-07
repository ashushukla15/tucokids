/**
 * API Service for Corn Analytics Dashboard
 * Communicates with backend at http://localhost:3000/api
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

// Types matching backend responses
export interface FilterOptions {
    platforms: string[];
    cities: string[];
    weekdays: string[];
    dateRange: {
        min_date: string;
        max_date: string;
    };
}

export interface SkuDiagnosticRow {
    web_pid: string;
    sku_name: string;
    grammage: string;
    platform_name: string;
    city: string;
    area_name: string;
    pincode: number;
    osa_pct: number;
    status: 'In Stock' | 'OOS';
    gmv_loss: number;
    discount_pct: number;
    avg_aligned_price: number;
    avg_mrp: number;
    avg_selling_price: number;
    assortment: string;
    crawl_time: string;
}

export interface PlatformOverview {
    kpis: {
        overall_osa_pct: number;
        total_oos_instances: number;
        total_gmv_loss: number;
        active_assortment: number;
        avg_discount_pct: number;
        total_skus: number;
        in_stock_skus: number;
    };
    daily_trend: Array<{
        date: string;
        osa_pct: number;
        oos_instances: number;
    }>;
}

export interface PaginatedResponse<T> {
    success: boolean;
    message: string;
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
    };
    timestamp: string;
}

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
    timestamp: string;
}

// Build query string from filters
function buildQueryParams(filters: Record<string, any>): string {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '' && value !== 'all') {
            // Handle array values
            if (Array.isArray(value)) {
                if (!value.includes('All') && value.length > 0) {
                    params.append(key, value[0]); // Use first value for single-select
                }
            } else {
                params.append(key, String(value));
            }
        }
    });

    return params.toString();
}

/**
 * Fetch products with high discount but low OSA
 */
export async function fetchHighDiscountLowOsa(filters: {
    platform_name?: string;
    start_date?: string;
    end_date?: string;
    weekday?: string;
    discount_threshold?: number;
    osa_threshold?: number;
    page?: number;
    limit?: number;
}): Promise<PaginatedResponse<{
    web_pid: string;
    product_name: string;
    platform_name: string;
    osa_pct: number;
    avg_mrp: number;
    avg_sp: number;
    avg_discount_pct: number;
    gmv_loss: number;
}>> {
    const queryString = buildQueryParams({
        platform_name: filters.platform_name,
        start_date: filters.start_date,
        end_date: filters.end_date,
        weekday: filters.weekday,
        discount_threshold: filters.discount_threshold || 20,
        osa_threshold: filters.osa_threshold || 80,
        page: filters.page || 1,
        limit: filters.limit || 10
    });

    return fetchApi('/products/high-discount-low-osa', queryString);
}

/**
 * Export diagnostic data as CSV
 */
export async function exportDiagnosticData(filters: Record<string, any>): Promise<Blob> {
    const queryString = buildQueryParams(filters);
    const url = `${API_BASE_URL}/diagnostic/export?${queryString}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Export failed: ${response.status} ${response.statusText}`);
    }

    return response.blob();
}

// Generic fetch wrapper
async function fetchApi<T>(endpoint: string, queryParams?: string): Promise<T> {
    const url = queryParams ? `${API_BASE_URL}${endpoint}?${queryParams}` : `${API_BASE_URL}${endpoint}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    const json = await response.json();

    if (!json.success) {
        throw new Error(json.message || 'API request failed');
    }

    return json;
}

// ==================== Filter APIs ====================

export async function fetchAllFilters(): Promise<FilterOptions> {
    const response = await fetchApi<ApiResponse<FilterOptions>>('/filters/all');
    return response.data;
}

export async function fetchAreas(city?: string): Promise<string[]> {
    const params = city && city !== 'All' ? `city=${encodeURIComponent(city)}` : '';
    const response = await fetchApi<ApiResponse<string[]>>('/filters/areas', params);
    return response.data;
}

export async function fetchPincodes(city?: string, areaName?: string): Promise<string[]> {
    const params = buildQueryParams({ city, area_name: areaName });
    const response = await fetchApi<ApiResponse<string[]>>('/filters/pincodes', params);
    return response.data;
}

// ==================== Diagnostic APIs ====================

export interface DiagnosticFilters {
    platform_name?: string;
    city?: string;
    area_name?: string;
    pincode?: string;
    weekday?: string;
    start_date: string;
    end_date: string;
    search?: string;
    sort_by?: string;
    order?: 'asc' | 'desc';
    page?: number;
    limit?: number;
}

export async function fetchSkuDiagnosticView(filters: DiagnosticFilters): Promise<PaginatedResponse<SkuDiagnosticRow>> {
    const params = buildQueryParams(filters);
    return await fetchApi<PaginatedResponse<SkuDiagnosticRow>>('/diagnostic/sku-view', params);
}

export async function fetchDiagnosticSummary(filters: DiagnosticFilters): Promise<ApiResponse<{
    total_products: number;
    in_stock_count: number;
    oos_count: number;
    avg_osa_pct: number;
    total_gmv_loss: number;
    total_cities: number;
    total_pincodes: number;
}>> {
    const params = buildQueryParams(filters);
    return await fetchApi('/diagnostic/summary', params);
}

export async function fetchDiagnosticExport(filters: DiagnosticFilters): Promise<ApiResponse<any[]>> {
    const params = buildQueryParams(filters);
    return await fetchApi('/diagnostic/export', params);
}

// ==================== Platform APIs ====================

export async function fetchPlatformOverview(filters: DiagnosticFilters): Promise<ApiResponse<PlatformOverview>> {
    const params = buildQueryParams(filters);
    return await fetchApi<ApiResponse<PlatformOverview>>('/platform/overview', params);
}

export async function fetchOsaTrend(filters: DiagnosticFilters): Promise<ApiResponse<Array<{ date: string; osa_pct: number; oos_instances: number }>>> {
    const params = buildQueryParams(filters);
    return await fetchApi('/platform/osa-trend', params);
}

export async function fetchGmvTrend(filters: DiagnosticFilters): Promise<ApiResponse<Array<{ date: string; gmv_loss: number }>>> {
    const params = buildQueryParams(filters);
    return await fetchApi('/platform/gmv-trend', params);
}

export async function fetchOosByPlatform(filters: DiagnosticFilters): Promise<ApiResponse<Array<{ platform_name: string; oos_instances: number; osa_pct: number }>>> {
    const params = buildQueryParams(filters);
    return await fetchApi('/platform/oos-by-platform', params);
}

// ==================== Product APIs ====================

export async function fetchProductSummary(filters: DiagnosticFilters): Promise<PaginatedResponse<any>> {
    const params = buildQueryParams(filters);
    return await fetchApi('/products/summary', params);
}

export async function fetchTopGainers(filters: DiagnosticFilters): Promise<ApiResponse<any[]>> {
    const params = buildQueryParams({ ...filters, limit: 5 });
    return await fetchApi('/products/top-gainers', params);
}

export async function fetchTopDecliners(filters: DiagnosticFilters): Promise<ApiResponse<any[]>> {
    const params = buildQueryParams({ ...filters, limit: 5 });
    return await fetchApi('/products/top-decliners', params);
}

export interface DiscountStat {
    range_start: number;
    sku_count: number;
    avg_osa: number;
}

export async function fetchDiscountStats(filters: DiagnosticFilters): Promise<ApiResponse<DiscountStat[]>> {
    const params = buildQueryParams(filters);
    return await fetchApi('/products/discount-stats', params);
}

// ==================== City APIs ====================

export async function fetchCitySummary(filters: DiagnosticFilters): Promise<PaginatedResponse<any>> {
    const params = buildQueryParams(filters);
    return await fetchApi('/city/summary', params);
}

// ==================== Health Check ====================

export async function checkHealth(): Promise<boolean> {
    try {
        const response = await fetch(`${API_BASE_URL}/health/ping`);
        const data = await response.json();
        return data.success === true;
    } catch {
        return false;
    }
}
