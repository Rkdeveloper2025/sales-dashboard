import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let appComponent: App;
  let componentView: HTMLElement;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideZonelessChangeDetection()]
    }).compileComponents();
    fixture = TestBed.createComponent(App);
    appComponent = fixture.componentInstance;
    componentView = fixture.debugElement.nativeElement;
  });

  it('should create the app', () => {
    expect(appComponent).toBeTruthy();
  });
  it('Should have kpi-component embedded', () => {
    const kpiComponent = componentView.querySelector('app-kpi-card');
    expect(kpiComponent).toBeTruthy();
  });
  it('Should have revenue chart component embedded', () => {
    const revenueComponent = componentView.querySelector('app-revenue-chart');
    expect(revenueComponent).toBeTruthy();
  });
  it('Should have sales by category chart component embedded', () => {
    const salesComponent = componentView.querySelector('app-sales-by-category-chart');
    expect(salesComponent).toBeTruthy();
  });
  it('Should have paginated data table component embedded', () => {
    const dataTableComponent = componentView.querySelector('app-paginated-data-table');
    expect(dataTableComponent).toBeTruthy();
  });
});
