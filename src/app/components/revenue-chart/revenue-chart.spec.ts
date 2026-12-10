import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { MonthlyRevenue } from '../../Modals/custom-data-types';
import { DashboardService } from '../../services/dashboard-service';
import { RevenueChart } from './revenue-chart';

describe('RevenueChart', () => {
  const monthlyRevenue: MonthlyRevenue = {
    monthlyRevenue: [
      { month: 'Jan', revenue: 1000 },
      { month: 'Feb', revenue: 2000 },
      { month: 'Mar', revenue: 3000 }
    ]
  };

  let fixture: ComponentFixture<RevenueChart>;
  let resourceState: ReturnType<typeof createResourceState>;
  let getMonthlyRevenue: ReturnType<typeof vi.fn>;

  function createResourceState(hasValue = false, error: unknown = undefined) {
    return {
      hasValue: signal(hasValue),
      value: signal(monthlyRevenue),
      error: signal(error)
    };
  }

  async function createComponent(hasValue = false, error: unknown = undefined) {
    resourceState = createResourceState(hasValue, error);
    getMonthlyRevenue = vi.fn(() => resourceState);

    await TestBed.configureTestingModule({
      imports: [RevenueChart],
      providers: [
        { provide: DashboardService, useValue: { getmonthlyRevenue: getMonthlyRevenue } }
      ]
    })
      .overrideComponent(RevenueChart, {
        remove: { imports: [BaseChartDirective] },
        add: { schemas: [NO_ERRORS_SCHEMA] }
      })
      .compileComponents();

    fixture = TestBed.createComponent(RevenueChart);
    fixture.detectChanges();
  }

  beforeEach(() => {
    TestBed.resetTestingModule();
  });

  it('requests monthly revenue from the dashboard service and displays loading state', async () => {
    await createComponent();

    expect(getMonthlyRevenue).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.querySelector('mat-progress-spinner')).toBeTruthy();
  });

  it('displays an error when the monthly revenue request fails', async () => {
    await createComponent(false, new Error('Request failed'));

    expect(fixture.nativeElement.textContent).toContain('Error loading chart data');
    expect(fixture.nativeElement.querySelector('mat-progress-spinner')).toBeNull();
  });

  it('calculates and displays revenue KPIs when data becomes available', async () => {
    await createComponent();

    resourceState.hasValue.set(true);
    fixture.detectChanges();

    const content = fixture.nativeElement.textContent;
    expect(content).toContain('$6.0K');
    expect(content).toContain('$2.0K');
    expect(content).toContain('Mar — $3.0K');
    expect(content).toContain('Jan — $1.0K');
    expect(fixture.nativeElement.querySelector('mat-progress-spinner')).toBeNull();
  });
});
