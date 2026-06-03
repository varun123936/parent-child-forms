import { Component, OnInit } from '@angular/core';
import { Product, ProductService } from '../services/product.service';
import { CartService } from '../services/cart.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-products',
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.css']
})
export class ProductsComponent implements OnInit {

products: Product[] = [];
catogary: string = '';

  constructor(private productService: ProductService, private cartService: CartService,private router:Router) {}

  ngOnInit(): void {
    this.productService.getProducts().subscribe(data => {
      this.products = data;
    });
  }

addToCart(product: Product) {
    this.cartService.addToCart(product);
    console.log('Added to cart:', product);
    // this.router.navigate(['/cart']);
  }


  receiveCatogary(msg: string) {
    this.catogary = msg;  // Update the message received from child
    debugger;
  }
}
