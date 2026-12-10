import { httpResource, HttpResourceRef } from '@angular/common/http';
import { inject, Injectable, Injector, Signal } from '@angular/core';
import { AppUrls } from '../Modals/urls';
import { CategoryWiseSales, MonthlyRevenue, ProductList } from '../Modals/custom-data-types';
import { debounceTime } from 'rxjs';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private injector = inject(Injector);
  getmonthlyRevenue() {
    return httpResource(() => AppUrls.monthlyRevenue) as HttpResourceRef<MonthlyRevenue>;
  }
  getCategoryWiseSales() {
    return httpResource(() => AppUrls.salesByCategory) as HttpResourceRef<CategoryWiseSales>;
  }
  getProducts(searchedText: Signal<string|undefined>, limit: Signal<number>, skip: Signal<number>, sortBy: Signal<string>, orderBy: Signal<string>) {
    return httpResource(() => `${AppUrls.products}?q=${searchedText()}&limit=${limit()}&skip=${skip()}&sortBy=${sortBy()}&order=${orderBy()}`,{injector: this.injector}) as HttpResourceRef<ProductList>;
  }
  /**
 * Creates a debounced version of the provided function
 * @param searchText 
 * @param delay  in milliseconds
 * @returns a signal<string>
 */
debounceFunction = (searchText:Signal<string | undefined>,delay: number) => {
    const observer$ = toObservable(searchText).pipe(debounceTime(delay));

    return toSignal(observer$);
};
}
