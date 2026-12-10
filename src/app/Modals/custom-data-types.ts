export interface MonthlyRevenue {
  monthlyRevenue: { month: string; revenue: number }[];
}
export interface RevenueKpi {
  totalRevenue:number;
  averageRevenue:number;
  highestMonth:{ month: string; revenue: number };
  lowestMonth:{ month: string; revenue: number };
}
export interface CategoryWiseSales {
  weekly: CategorySales[];
  monthly:CategorySales[];
  quarterly:CategorySales[];
  halfyearly:CategorySales[];
  yearly:CategorySales[];
}
export interface CategorySales {
  name:string;
  value:number;
}
export interface ProductList {
  products:Product[],
  total:number;
  skip:number;
  limit:number;
}
export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand?: string;
  category: string;
  tags:string[];
  weight:number;
  sku:string;
  dimensions:Dimension;
  warrantyInformation:string;
  shippingInformation:string;
  availabilityStatus:string;
  reviews:Review[];
  returnPolicy:string;
  minimumOrderQuantity:number;
  meta:Meta;
  thumbnail?: string;
  images?: string[];
}
export interface Dimension {
  width: number;
  height: number;
  depth: number;
}
export interface Review {
  rating: number;
  comment:string;
  date:string;
  reviewerName:string;
  reviewerEmail:string;
}
export interface Meta {
  createdAt:string;
  updatedAt:string;
  barcode:string;
  qrCode:string;
}