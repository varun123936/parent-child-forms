import { Component, OnInit } from '@angular/core';
import { Product } from '../services/product.service';
import { CartItem, CartService } from '../services/cart.service';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css']
})
export class CartComponent implements OnInit{
cartItems: CartItem[] = [];

constructor(private cartService: CartService){}

ngOnInit(): void {
    this.cartService.cart$.subscribe(items => {
      this.cartItems = items;
    });
  }

//   removeItem(productId: number) {
//   this.cartService.removeFromCart(productId);
//   }

clearCart() {
  if (confirm('Are you sure you want to clear the cart?')) {
    this.cartService.clearCart();
  }
}

removeOne(productId: number) {
  this.cartService.removeOne(productId);
}

addOne(product: Product) {
  this.cartService.addToCart(product);
}

removeItem(productId: number) {
  this.cartService.removeItem(productId);
}

}
