export interface DashboardData {
  date: string;
  platform: string;
  skuName: string;
  city: string;
  areaName: string;
  pincode: string;
  availabilityStatus: 'In Stock' | 'OOS';
  osa: number;
  productUrl: string;
  productImage: string;
  alignedPrice: number;
  mrp: number;
  sellingPrice: number;
  discount: number;
  gmvLoss: number;
  assortmentFlag: 'Listed' | 'Not Listed';
  crawlTime: string;
}

export interface FilterState {
  platform: string[];
  city: string[];
  areaName: string[];
  pincode: string[];
  dateRange: string;
  weekday: string[];
  startDate: string;
  endDate: string;
}

export interface KPIMetrics {
  overallOSA: number;
  totalOOS: number;
  totalGMVLoss: number;
  activeAssortment: number;
  avgDiscount: number;
  avgCrawlTime: string;
  slaCompliance: number;
}