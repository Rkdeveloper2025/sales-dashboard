import { DecimalPipe, NgClass } from '@angular/common';
import { Component, effect, inject } from '@angular/core';
import { ArcElement, Chart, ChartConfiguration, ChartOptions, DoughnutController, Legend, Tooltip } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { DashboardService } from '../../services/dashboard-service';
import { HttpResourceRef } from '@angular/common/http';
import { CategoryWiseSales } from '../../Modals/custom-data-types';
import { MatProgressSpinner } from "@angular/material/progress-spinner";

interface PeriodOption {
  label: string;
  value: 'weekly' | 'monthly' | 'quarterly' | 'halfyearly' | 'yearly';
}

@Component({
  selector: 'app-sales-by-category-chart',
  imports: [
    BaseChartDirective,
    DecimalPipe,
    NgClass,
    MatProgressSpinner
],
  templateUrl: './sales-by-category-chart.html',
  styleUrl: './sales-by-category-chart.css',
})
export class SalesByCategoryChart {
  
  private dashboardService = inject(DashboardService);
  public chartDataRef = this.dashboardService.getCategoryWiseSales();
  periodOptions: PeriodOption[] = [
    { label: 'Weekly', value: 'weekly' },
    { label: 'Monthly', value: 'monthly' },
    { label: 'Quarterly', value: 'quarterly' },
    { label: 'Half Yearly', value: 'halfyearly' },
    { label: 'Yearly', value: 'yearly' }
  ];
  selectedPeriod: PeriodOption['value'] = 'monthly';

  doughnutChartData: ChartConfiguration<'doughnut'>['data'] = {
    labels: [],
    datasets: [{ data: [], backgroundColor: ['#6366F1', '#14B8A6', '#F59E0B', '#EF4444', '#A855F7'], hoverOffset: 8 }]
  };

  doughnutChartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    plugins: {
      legend: { position: 'bottom', labels: { boxWidth: 12, padding: 16 } }
    }
  };

  totalSales = 0;
  categoryDetails: Array<{ label: string; value: number; percentage: number }> = [];
  topCategory = { label: '', value: 0 };
  growthLabel = '+12.4%';
  categoryCount = 0;

  private dataByPeriod = {
    weekly: [12000, 9500, 7800, 6400, 4200],
    monthly: [72000, 58000, 43000, 35000, 27000],
    quarterly: [220000, 180000, 130000, 95000, 76000],
    halfyearly: [430000, 320000, 250000, 180000, 150000],
    yearly: [820000, 650000, 500000, 360000, 290000]
  };

  private categories: string[] = [];
  constructor() {
    // 2. Register them explicitly before the canvas initializes
    Chart.register(
      DoughnutController,
      ArcElement,
      Legend,
      Tooltip
    );
    effect(() => {
      if (this.chartDataRef?.hasValue()) {
        this.dataByPeriod = {
          weekly: this.chartDataRef.value().weekly.map((category) => category.value),
          monthly: this.chartDataRef.value().monthly.map((category) => category.value),
          quarterly: this.chartDataRef.value().quarterly.map((category) => category.value),
          halfyearly: this.chartDataRef.value().halfyearly.map((category) => category.value),
          yearly: this.chartDataRef.value().yearly.map((category) => category.value)
        }
        this.categories = this.chartDataRef.value().weekly.map((category) => category.name);
        this.updateChartData();
      }
      
    })
    
  }
  selectPeriod(period: PeriodOption['value']): void {
    this.selectedPeriod = period;
    this.updateChartData();
  }

  private updateChartData(): void {
    const values = this.dataByPeriod[this.selectedPeriod];
    const total = values.reduce((sum, value) => sum + value, 0);

    this.doughnutChartData = {
      labels: this.categories,
      datasets: [{ ...this.doughnutChartData.datasets[0], data: values }]
    };

    this.totalSales = total;
    this.categoryDetails = values.map((value, index) => ({
      label: this.categories[index],
      value,
      percentage: Math.round((value / total) * 100)
    }));
    this.topCategory = this.categoryDetails.reduce((best, item) => item.value > best.value ? item : best, this.categoryDetails[0]);
    this.categoryCount = this.categories.length;
  }

  get selectedPeriodLabel(): string {
    const option = this.periodOptions.find(opt => opt.value === this.selectedPeriod);
    return option ? option.label : 'Monthly';
  }
  
}
