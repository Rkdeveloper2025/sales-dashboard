import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { CategoryWiseSales } from '../../Modals/custom-data-types';
import { DashboardService } from '../../services/dashboard-service';
import { SalesByCategoryChart } from './sales-by-category-chart';

describe('SalesByCategoryChart', () => {
  const categorySales: CategoryWiseSales = {
    weekly: [
      { name: 'Electronics', value: 120 },
      { name: 'Books', value: 80 },
      { name: 'Home', value: 50 }
    ],
    monthly: [
      { name: 'Electronics', value: 700 },
      { name: 'Books', value: 200 },
      { name: 'Home', value: 100 }
    ],
    quarterly: [
      { name: 'Electronics', value: 2100 },
      { name: 'Books', value: 600 },
      { name: 'Home', value: 300 }
    ],
    halfyearly: [
      { name: 'Electronics', value: 4200 },
      { name: 'Books', value: 1200 },
      { name: 'Home', value: 600 }
    ],
    yearly: [
      { name: 'Electronics', value: 8400 },
      { name: 'Books', value: 2400 },
      { name: 'Home', value: 1200 }
    ]
  };

  let fixture: ComponentFixture<SalesByCategoryChart>;
  let resourceState: ReturnType<typeof createResourceState>;
  let getCategoryWiseSales: ReturnType<typeof vi.fn>;

  function createResourceState(hasValue = false, error: unknown = undefined) {
    return {
      hasValue: signal(hasValue),
      value: signal(categorySales),
      error: signal(error)
    };
  }

  async function createComponent(hasValue = false, error: unknown = undefined) {
    resourceState = createResourceState(hasValue, error);
    getCategoryWiseSales = vi.fn(() => resourceState);

    await TestBed.configureTestingModule({
      imports: [SalesByCategoryChart],
      providers: [
        { provide: DashboardService, useValue: { getCategoryWiseSales } }
      ]
    })
      .overrideComponent(SalesByCategoryChart, {
        remove: { imports: [BaseChartDirective] },
        add: { schemas: [NO_ERRORS_SCHEMA] }
      })
      .compileComponents();

    fixture = TestBed.createComponent(SalesByCategoryChart);
    fixture.detectChanges();
  }

  beforeEach(() => {
    TestBed.resetTestingModule();
  });

  it('requests category sales from the dashboard service and displays loading state', async () => {
    await createComponent();

    expect(getCategoryWiseSales).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.querySelector('mat-progress-spinner')).toBeTruthy();
  });

  it('displays an error when the category sales request fails', async () => {
    await createComponent(false, new Error('Request failed'));

    expect(fixture.nativeElement.textContent).toContain('Error loading chart data');
    expect(fixture.nativeElement.querySelector('mat-progress-spinner')).toBeNull();
  });

  it('calculates monthly summaries and renders the category breakdown when data is available', async () => {
    await createComponent(true);

    const component = fixture.componentInstance;

    expect(component.selectedPeriod).toBe('monthly');
    expect(component.totalSales).toBe(1000);
    expect(component.topCategory).toEqual({ label: 'Electronics', value: 700, percentage: 70 });
    expect(component.categoryCount).toBe(3);
    expect(component.doughnutChartData.labels).toEqual(['Electronics', 'Books', 'Home']);
    expect(component.doughnutChartData.datasets[0].data).toEqual([700, 200, 100]);
    expect(fixture.nativeElement.textContent).toContain('Electronics');
    expect(fixture.nativeElement.textContent).toContain('70%');
    expect(fixture.nativeElement.querySelector('mat-progress-spinner')).toBeNull();
  });

  it('updates chart summaries and selected period when a period is selected', async () => {
    await createComponent(true);

    const buttons = fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>;
    const weeklyButton = Array.from(buttons).find(button => button.textContent?.trim() === 'Weekly');

    expect(weeklyButton).toBeDefined();
    weeklyButton?.click();
    fixture.detectChanges();

    const component = fixture.componentInstance;
    expect(component.selectedPeriod).toBe('weekly');
    expect(component.selectedPeriodLabel).toBe('Weekly');
    expect(component.totalSales).toBe(250);
    expect(component.doughnutChartData.datasets[0].data).toEqual([120, 80, 50]);
    expect(fixture.nativeElement.textContent).toContain('for Weekly');
  });
});
