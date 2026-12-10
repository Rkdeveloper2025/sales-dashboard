import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { KpiCard } from "./components/kpi-card/kpi-card";
import { RevenueChart } from "./components/revenue-chart/revenue-chart";
import { SalesByCategoryChart } from "./components/sales-by-category-chart/sales-by-category-chart";
import { PaginatedDataTable } from "./components/paginated-data-table/paginated-data-table";

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, KpiCard, RevenueChart, SalesByCategoryChart, PaginatedDataTable],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  
}
