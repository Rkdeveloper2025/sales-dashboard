import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { ApplicationRef } from '@angular/core';
import { CategoryWiseSales, MonthlyRevenue, ProductList } from '../Modals/custom-data-types';
import { AppUrls } from '../Modals/urls';
import { DashboardService } from './dashboard-service';

describe('DashboardService', () => {
  let service: DashboardService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(DashboardService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('loads monthly revenue from the configured endpoint', async () => {
    const monthlyRevenue: MonthlyRevenue = {
      monthlyRevenue: [{ month: 'Jan', revenue: 1000 }]
    };
    const resource = TestBed.runInInjectionContext(() => service.getmonthlyRevenue());
    TestBed.tick();

    const request = httpTestingController.expectOne(AppUrls.monthlyRevenue);
    expect(request.request.method).toBe('GET');
    request.flush(monthlyRevenue);
    await TestBed.inject(ApplicationRef).whenStable();

    expect(resource.hasValue()).toBe(true);
    expect(resource.value()).toEqual(monthlyRevenue);
  });

  it('loads category sales from the configured endpoint', async () => {
    const categorySales: CategoryWiseSales = {
      weekly: [{ name: 'Electronics', value: 10 }],
      monthly: [{ name: 'Electronics', value: 100 }],
      quarterly: [{ name: 'Electronics', value: 300 }],
      halfyearly: [{ name: 'Electronics', value: 600 }],
      yearly: [{ name: 'Electronics', value: 1200 }]
    };
    const resource = TestBed.runInInjectionContext(() => service.getCategoryWiseSales());
    TestBed.tick();

    const request = httpTestingController.expectOne(AppUrls.salesByCategory);
    expect(request.request.method).toBe('GET');
    request.flush(categorySales);
    await TestBed.inject(ApplicationRef).whenStable();

    expect(resource.hasValue()).toBe(true);
    expect(resource.value()).toEqual(categorySales);
  });

  it('builds the products URL from the supplied query signals and loads the response', async () => {
    const searchedText = signal<string | undefined>('phone');
    const limit = signal(10);
    const skip = signal(20);
    const sortBy = signal('price');
    const orderBy = signal('desc');
    const productList: ProductList = { products: [], total: 0, skip: 20, limit: 10 };
    const resource = TestBed.runInInjectionContext(() =>
      service.getProducts(searchedText, limit, skip, sortBy, orderBy)
    );
    TestBed.tick();

    const request = httpTestingController.expectOne(
      `${AppUrls.products}?q=phone&limit=10&skip=20&sortBy=price&order=desc`
    );
    expect(request.request.method).toBe('GET');
    request.flush(productList);
    await TestBed.inject(ApplicationRef).whenStable();

    expect(resource.hasValue()).toBe(true);
    expect(resource.value()).toEqual(productList);
  });

  it('reacts to changes in product query signals', () => {
    const searchedText = signal<string | undefined>('phone');
    const limit = signal(10);
    const skip = signal(0);
    const sortBy = signal('title');
    const orderBy = signal('asc');
    TestBed.runInInjectionContext(() =>
      service.getProducts(searchedText, limit, skip, sortBy, orderBy)
    );
    TestBed.tick();

    const initialRequest = httpTestingController.expectOne(
      `${AppUrls.products}?q=phone&limit=10&skip=0&sortBy=title&order=asc`
    );
    initialRequest.flush({ products: [], total: 0, skip: 0, limit: 10 });

    searchedText.set('tablet');
    limit.set(5);
    skip.set(10);
    sortBy.set('rating');
    orderBy.set('desc');
    TestBed.tick();

    const updatedRequest = httpTestingController.expectOne(
      `${AppUrls.products}?q=tablet&limit=5&skip=10&sortBy=rating&order=desc`
    );
    expect(updatedRequest.request.method).toBe('GET');
    updatedRequest.flush({ products: [], total: 0, skip: 10, limit: 5 });
  });

  it('debounces search signal changes', async () => {
    const searchText = signal<string | undefined>('initial');
    const debouncedText = TestBed.runInInjectionContext(() =>
      service.debounceFunction(searchText, 20)
    );
    TestBed.tick();

    searchText.set('first');
    TestBed.tick();
    searchText.set('latest');
    TestBed.tick();

    await new Promise(resolve => setTimeout(resolve, 40));

    expect(debouncedText()).toBe('latest');
  });
});
