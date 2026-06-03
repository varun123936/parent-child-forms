import { Component } from '@angular/core';
import { ProductService } from '../product.service';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-product',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './product.component.html',
  styleUrl: './product.component.css'
})
export class ProductComponent {
  products: any[] = [];

  category = '';
  brand = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.category = params['category'] || '';
      this.brand = params['brand'] || '';

      this.loadProducts();
    });
  }

  applyFilters() {
    this.router.navigate([], {
      queryParams: {
        category: this.category || null,
        brand: this.brand || null
      },
      queryParamsHandling: 'merge'
    });
  }

  loadProducts() {
    this.productService
      .getProducts({ category: this.category, brand: this.brand })
      .subscribe(data => this.products = data);
  }
}
