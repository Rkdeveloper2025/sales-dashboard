import { Component, computed, effect, inject, Signal, signal, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSort, MatSortModule, Sort } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Product } from '../../Modals/custom-data-types';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DashboardService } from '../../services/dashboard-service';



@Component({
  selector: 'app-paginated-data-table',
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './paginated-data-table.html',
  styleUrl: './paginated-data-table.css',
})
export class PaginatedDataTable {
  private dashboardService = inject(DashboardService);
  private limit = signal(5);
  private skip = signal(0);
  private sortBy = signal('title');
  private orderBy = signal('asc');
  protected searchedText = signal('');
  protected delayedSearchedText= this.dashboardService.debounceFunction(this.searchedText, 1000);
  protected displayedColumns = ['title', 'category', 'price', 'stock', 'rating'];
  protected productResourceRef = this.dashboardService.getProducts(this.delayedSearchedText,this.limit, this.skip,this.sortBy, this.orderBy);

  protected dataSource = new MatTableDataSource<Product>();
  //private paginator = viewChild(MatPaginator);
  private sort = viewChild(MatSort);

  constructor() { 
  // this.delayedSearchedText =  DebounceFunction(this.searchedText, 300);
   /* effect(() => {
     // this.dataSource.paginator = this.paginator();
      this.dataSource.sort = this.sort();
    }); */
    effect(() => {
      if (this.productResourceRef?.hasValue()) {
        this.dataSource.data = this.productResourceRef.value().products;
      }
    });
  }
  
  paginatorChangeHandler(event: PageEvent) {
    this.limit.set(event.pageSize);
    this.skip.set(event.pageIndex * event.pageSize);
  }
  productSearch(event: any) {
    this.limit.set(5);
    this.skip.set(0);
    this.searchedText.set(event.target.value);
  }
  sortChange(event: Sort) {
    this.sortBy.set(event.active);
    this.orderBy.set(event.direction);
  }
}
