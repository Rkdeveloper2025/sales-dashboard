import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import {
  signal,
  Signal,
} from '@angular/core';

import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';

import { PaginatedDataTable } from './paginated-data-table';
import { Product, ProductList } from '../../Modals/custom-data-types';
import { DashboardService } from '../../services/dashboard-service';
import { TestData } from '../../Modals/test-data';



describe('PaginatedDataTable', () => {
  let fixture: ComponentFixture<PaginatedDataTable>;
  let component: PaginatedDataTable;

  /**
   * A small reactive fake for HttpResourceRef.
   *
   * The real HttpResourceRef has signal-backed state.
   * We mimic the important part needed by the component:
   *
   *   hasValue()
   *   value()
   */
  let resourceHasValue: ReturnType<typeof signal<boolean>>;
  let resourceValue: ReturnType<typeof signal<ProductList | undefined>>;
  let resourceError: ReturnType<typeof signal<unknown>>;

  let resourceRef: {
    hasValue: () => boolean;
    value: () => ProductList;
    error: () => unknown;
  };

  let dashboardServiceMock: {
    debounceFunction: ReturnType<typeof vi.fn>;
    getProducts: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    resourceHasValue = signal(false);
    resourceValue = signal<ProductList | undefined>(undefined);
    resourceError = signal<unknown>(undefined);

    resourceRef = {
      hasValue: vi.fn(() => resourceHasValue()),
      value: vi.fn(() => resourceValue()!),
      error: vi.fn(() => resourceError()),
    };

    dashboardServiceMock = {
      /**
       * For component tests we don't want to test the actual debounce
       * implementation. That belongs in DashboardService.spec.ts.
       *
       * Returning the original signal makes delayedSearchedText behave
       * synchronously in this test.
       */
      debounceFunction: vi.fn(
        (searchText: Signal<string | undefined>) => searchText
      ),

      /**
       * The component calls getProducts() once during construction.
       * The returned fake resource is used by the component's effect.
       */
      getProducts: vi.fn(() => resourceRef),
    };

    await TestBed.configureTestingModule({
      imports: [PaginatedDataTable],
      providers: [
        {
          provide: DashboardService,
          useValue: dashboardServiceMock,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PaginatedDataTable);
    component = fixture.componentInstance;

    /**
     * Initial change detection allows Angular to process the component
     * and its reactive effects.
     */
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    fixture?.destroy();
  });


  // --------------------------------------------------------------------------
  // Creation
  // --------------------------------------------------------------------------

  describe('creation', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should call debounceFunction with searchedText and 1000ms', () => {
      expect(
        dashboardServiceMock.debounceFunction
      ).toHaveBeenCalledOnce();

      const [searchedText, delay] =
        dashboardServiceMock.debounceFunction.mock.calls[0];

      expect(searchedText).toBe(
        component['searchedText']
      );
      expect(delay).toBe(1000);
    });

    it('should call getProducts once during construction', () => {
      expect(
        dashboardServiceMock.getProducts
      ).toHaveBeenCalledOnce();
    });

    it('should pass the expected signals to getProducts', () => {
      const [
        searchedText,
        limit,
        skip,
        sortBy,
        orderBy,
      ] = dashboardServiceMock.getProducts.mock.calls[0];

      expect(searchedText()).toBe('');
      expect(limit()).toBe(5);
      expect(skip()).toBe(0);
      expect(sortBy()).toBe('title');
      expect(orderBy()).toBe('asc');
    });

    /* it('should initialize displayed columns', () => {
      expect(component.displayedColumns).toEqual([
        'title',
        'category',
        'price',
        'stock',
        'rating',
      ]);
    }); */
  });


  // --------------------------------------------------------------------------
  // Pagination
  // --------------------------------------------------------------------------

  describe('paginatorChangeHandler', () => {
    it('should update limit with page size', () => {
      component.paginatorChangeHandler({
        pageIndex: 2,
        pageSize: 10,
        length: 100,
      });

      expect(component['limit']()).toBe(10);
    });

    it('should update skip using page index and page size', () => {
      component.paginatorChangeHandler({
        pageIndex: 2,
        pageSize: 10,
        length: 100,
      });

      expect(component['skip']()).toBe(20);
    });

    it('should update both limit and skip', () => {
      component.paginatorChangeHandler({
        pageIndex: 3,
        pageSize: 25,
        length: 200,
      });

      expect(component['limit']()).toBe(25);
      expect(component['skip']()).toBe(75);
    });

    it('should not call getProducts again when pagination changes', () => {
      component.paginatorChangeHandler({
        pageIndex: 2,
        pageSize: 10,
        length: 100,
      });

      expect(
        dashboardServiceMock.getProducts
      ).toHaveBeenCalledOnce();
    });
  });


  // --------------------------------------------------------------------------
  // Search
  // --------------------------------------------------------------------------

  describe('productSearch', () => {
    it('should update searchedText', () => {
      component.productSearch({
        target: {
          value: 'laptop',
        },
      });

      expect(
        component['searchedText']()
      ).toBe('laptop');
    });

    it('should reset limit to 5', () => {
      component.paginatorChangeHandler({
        pageIndex: 3,
        pageSize: 20,
        length: 100,
      });

      expect(component['limit']()).toBe(20);

      component.productSearch({
        target: {
          value: 'laptop',
        },
      });

      expect(component['limit']()).toBe(5);
    });

    it('should reset skip to 0', () => {
      component.paginatorChangeHandler({
        pageIndex: 3,
        pageSize: 20,
        length: 100,
      });

      expect(component['skip']()).toBe(60);

      component.productSearch({
        target: {
          value: 'laptop',
        },
      });

      expect(component['skip']()).toBe(0);
    });

    it('should reset pagination when searching', () => {
      component.paginatorChangeHandler({
        pageIndex: 4,
        pageSize: 25,
        length: 200,
      });

      component.productSearch({
        target: {
          value: 'phone',
        },
      });

      expect(component['limit']()).toBe(5);
      expect(component['skip']()).toBe(0);
      expect(component['searchedText']()).toBe('phone');
    });

    it('should not call getProducts again when search changes', () => {
      component.productSearch({
        target: {
          value: 'laptop',
        },
      });

      expect(
        dashboardServiceMock.getProducts
      ).toHaveBeenCalledOnce();
    });
  });


  // --------------------------------------------------------------------------
  // Sorting
  // --------------------------------------------------------------------------

  describe('sortChange', () => {
    it('should update sortBy', () => {
      component.sortChange({
        active: 'price',
        direction: 'desc',
      });

      expect(
        component['sortBy']()
      ).toBe('price');
    });

    it('should update orderBy', () => {
      component.sortChange({
        active: 'price',
        direction: 'desc',
      });

      expect(
        component['orderBy']()
      ).toBe('desc');
    });

    it('should update both sorting signals', () => {
      component.sortChange({
        active: 'rating',
        direction: 'asc',
      });

      expect(component['sortBy']()).toBe('rating');
      expect(component['orderBy']()).toBe('asc');
    });

    it('should handle clearing the sort direction', () => {
      component.sortChange({
        active: 'title',
        direction: '',
      });

      expect(component['sortBy']()).toBe('title');
      expect(component['orderBy']()).toBe('');
    });

    it('should not call getProducts again when sorting changes', () => {
      component.sortChange({
        active: 'price',
        direction: 'desc',
      });

      expect(
        dashboardServiceMock.getProducts
      ).toHaveBeenCalledOnce();
    });
  });


  // --------------------------------------------------------------------------
  // Resource -> dataSource
  // --------------------------------------------------------------------------

  describe('productResourceRef', () => {
    const products: Product[] = TestData;

    it('should display a loading indicator while the resource is pending', () => {
      expect(
        fixture.nativeElement.querySelector('[data-testid="progress-spinner"]')
      ).toBeTruthy();
    });

    it('should display an error message when the resource fails', () => {
      resourceError.set(new Error('Request failed'));

      fixture.detectChanges();

      expect(fixture.nativeElement.textContent).toContain('Error loading chart data');
      expect(
        fixture.nativeElement.querySelector('[data-testid="progress-spinner"]')
      ).toBeNull();
    });

    it('should not populate dataSource when resource has no value', async () => {
      resourceHasValue.set(false);

      fixture.detectChanges();
      await fixture.whenStable();

      expect(
        component['dataSource'].data
      ).toEqual([]);
    });

    it('should populate dataSource when resource has a value', async () => {
      resourceValue.set({
        products,
      } as ProductList);

      resourceHasValue.set(true);

      /**
       * The effect depends on the fake resource methods, which internally
       * read signals. Changing those signals causes the effect to run.
       */
      await fixture.whenStable();

      expect(
        component['dataSource'].data
      ).toEqual(products);
    });

    it('should render product rows when resource data becomes available', async () => {
      resourceValue.set({
        products: [TestData[0]],
      } as ProductList);
      resourceHasValue.set(true);

      await fixture.whenStable();
      fixture.detectChanges();

      expect(fixture.nativeElement.textContent).toContain(TestData[0].title);
      expect(fixture.nativeElement.querySelector('mat-paginator')).toBeTruthy();
    });

    it('should display an empty state when the resource contains no products', async () => {
      resourceValue.set({
        products: [],
        total: 0,
        skip: 0,
        limit: 5,
      });
      resourceHasValue.set(true);

      await fixture.whenStable();
      fixture.detectChanges();

      expect(fixture.nativeElement.textContent).toContain('No products found');
      expect(fixture.nativeElement.querySelector('mat-paginator')).toBeNull();
    });

    it('should replace dataSource when resource value changes', async () => {
      const firstProducts: Product[] = [TestData[0]];

      const secondProducts: Product[] = [TestData[1]];

      resourceHasValue.set(true);
      resourceValue.set({
        products: firstProducts,
      } as ProductList);

      await fixture.whenStable();

      expect(
        component['dataSource'].data
      ).toEqual(firstProducts);

      resourceValue.set({
        products: secondProducts,
      } as ProductList);

      await fixture.whenStable();

      expect(
        component['dataSource'].data
      ).toEqual(secondProducts);
    });
  });


  // --------------------------------------------------------------------------
  // Component -> service reactive contract
  // --------------------------------------------------------------------------

  describe('service reactive contract', () => {
    it('should pass reactive signals to the service', () => {
      const [
        searchedText,
        limit,
        skip,
        sortBy,
        orderBy,
      ] = dashboardServiceMock.getProducts.mock.calls[0];

      expect(typeof searchedText).toBe('function');
      expect(typeof limit).toBe('function');
      expect(typeof skip).toBe('function');
      expect(typeof sortBy).toBe('function');
      expect(typeof orderBy).toBe('function');
    });

    it('should expose updated pagination values through the signals passed to the service', () => {
      const [
        ,
        limit,
        skip,
      ] = dashboardServiceMock.getProducts.mock.calls[0];

      component.paginatorChangeHandler({
        pageIndex: 2,
        pageSize: 10,
        length: 100,
      });

      expect(limit()).toBe(10);
      expect(skip()).toBe(20);
    });

    it('should expose updated search value through the signal passed to the service', () => {
      const [
        searchedText,
      ] = dashboardServiceMock.getProducts.mock.calls[0];

      component.productSearch({
        target: {
          value: 'laptop',
        },
      });

      expect(searchedText()).toBe('laptop');
    });

    it('should expose updated sorting values through the signals passed to the service', () => {
      const [
        ,
        ,
        ,
        sortBy,
        orderBy,
      ] = dashboardServiceMock.getProducts.mock.calls[0];

      component.sortChange({
        active: 'rating',
        direction: 'desc',
      });

      expect(sortBy()).toBe('rating');
      expect(orderBy()).toBe('desc');
    });
  });
});