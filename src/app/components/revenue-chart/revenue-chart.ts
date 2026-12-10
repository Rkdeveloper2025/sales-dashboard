import { HttpResourceRef } from '@angular/common/http';
import { Component, effect, inject, signal } from '@angular/core';
import { CategoryScale, Chart, ChartConfiguration, ChartOptions, LinearScale, LineController, LineElement, PointElement } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { MonthlyRevenue, RevenueKpi } from '../../Modals/custom-data-types';
import { DashboardService } from '../../services/dashboard-service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-revenue-chart',
  imports: [BaseChartDirective,MatProgressSpinnerModule],
  templateUrl: './revenue-chart.html',
  styleUrl: './revenue-chart.css',
})
export class RevenueChart {
  
  private dashboardService = inject(DashboardService);
  protected chartDataRef= this.dashboardService.getmonthlyRevenue();
  protected lineChartData: ChartConfiguration<'line'>['data'] | undefined;
  protected revenueKpi = signal<RevenueKpi>({ totalRevenue: 0, averageRevenue: 0, highestMonth: { month: '', revenue: 0 }, lowestMonth: { month: '', revenue: 0 } });

  protected lineChartOptions: ChartOptions<'line'> = {
    responsive: true,
    plugins: {
      legend: { display: true }
    },
    scales: {
      x: { display: true },
      y: { display: true, beginAtZero: true, ticks: { callback: (value) => `$${value}` } }
    }
  };
  constructor() {
    // 2. Register the scales manually before the canvas attempts to paint
    // 2. Explicitly register them before the template canvas initializes
    Chart.register(
      LineController,
      LineElement,
      PointElement,
      CategoryScale,
      LinearScale
    );
    effect(() => {
      if (this.chartDataRef?.hasValue()) {
        this.lineChartData = {
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
          datasets: [
            {
              data: this.chartDataRef.value().monthlyRevenue.map((dataItem) => dataItem.revenue),
              label: 'Monthly Revenue',
              fill: false,
              tension: 0.4,
              borderColor: '#3e95cd',
              backgroundColor: '#7bb6dd',
              pointRadius: 3
            }
          ]
        };
        this.revenueKpi.set({
          totalRevenue:this.chartDataRef.value().monthlyRevenue.reduce((sum, a) => sum + a.revenue, 0),
          averageRevenue:this.chartDataRef.value().monthlyRevenue.reduce((sum, a) => sum + a.revenue, 0) / this.chartDataRef.value().monthlyRevenue.length,
          highestMonth:this.chartDataRef.value().monthlyRevenue.reduce((max, current) => current.revenue > max.revenue ? current : max, this.chartDataRef.value().monthlyRevenue[0]),
          lowestMonth:this.chartDataRef.value().monthlyRevenue.reduce((min, current) => current.revenue < min.revenue ? current : min, this.chartDataRef.value().monthlyRevenue[0])
        });
      }
    })

  }
  



}
