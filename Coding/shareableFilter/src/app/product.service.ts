import { Injectable } from '@angular/core';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private products = [
    { id: 1, name: 'Samsung Galaxy S23', category: 'mobile', brand: 'samsung' },
    { id: 2, name: 'iPhone 14', category: 'mobile', brand: 'apple' },
    { id: 3, name: 'Samsung TV', category: 'tv', brand: 'samsung' },
    { id: 4, name: 'LG TV', category: 'tv', brand: 'lg' }
  ];

  getProducts(filters: any) {
    let result = this.products;

    if (filters.category) {
      result = result.filter(p => p.category === filters.category);
    }

    if (filters.brand) {
      result = result.filter(p => p.brand === filters.brand);
    }

    return of(result); // fake API
  }

  getAllProducts(){
    let result=this.products;
    return result;
  }

  constructor() { }
}
