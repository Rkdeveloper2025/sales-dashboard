import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KpiCard } from './kpi-card';

describe('KpiCard', () => {
  let component: KpiCard;
  let fixture: ComponentFixture<KpiCard>;
  let componentView: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KpiCard]
    })
    .compileComponents();

    fixture = TestBed.createComponent(KpiCard);
    component = fixture.componentInstance;
    componentView = fixture.debugElement.nativeElement;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('Should display total revenue label', () => {
    const totalRevenueElement = componentView.querySelector('[data-testid="total-revenue-label"]');
    expect(totalRevenueElement).toBeTruthy();
  });
  it('Should display total revenue', () => {
    const totalRevenueElement = componentView.querySelector('[data-testid="total-revenue"]');
    expect(totalRevenueElement).toBeTruthy();
  });
  it('Should display new orders label', () => {
    const newOrdersElement = componentView.querySelector('[data-testid="new-orders-label"]');
    expect(newOrdersElement).toBeTruthy();
  });
  it('Should display new orders', () => {
    const newOrdersElement = componentView.querySelector('[data-testid="new-orders"]');
    expect(newOrdersElement).toBeTruthy();
  });
  it('Should display active customers label', () => {
    const activeCustomersElement = componentView.querySelector('[data-testid="active-customers-label"]');
    expect(activeCustomersElement).toBeTruthy();
  });
  it('Should display active customers', () => {
    const activeCustomersElement = componentView.querySelector('[data-testid="active-customers"]');
    expect(activeCustomersElement).toBeTruthy();
  });
  it('Should display profit margin label', () => {
    const profitMarginElement = componentView.querySelector('[data-testid="profit-margin-label"]');
    expect(profitMarginElement).toBeTruthy();
  });
  it('Should display profit margin', () => {
    const profitMarginElement = componentView.querySelector('[data-testid="profit-margin"]');
    expect(profitMarginElement).toBeTruthy();
  });
  it('Should display profit margin change', () => {
    const profitMarginChangeElement = componentView.querySelector('[data-testid="profit-margin-change"]');
    expect(profitMarginChangeElement).toBeTruthy();
  });
  it('Should display profit margin updated', () => {
    const profitMarginUpdatedElement = componentView.querySelector('[data-testid="profit-margin-updated"]');
    expect(profitMarginUpdatedElement).toBeTruthy();
  });

});
