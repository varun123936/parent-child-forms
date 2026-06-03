import { Injectable } from '@angular/core';
import { Product } from './product.service';
import { BehaviorSubject } from 'rxjs';

export interface CartItem {
  product: Product;
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {

//   private cartItems: Product[] = [];
//   private cartSubject = new BehaviorSubject<Product[]>([]);
//   private cartCountSubject = new BehaviorSubject<number>(0);

//   cart$ = this.cartSubject.asObservable();
//   cartCount$ = this.cartCountSubject.asObservable();

// addToCart(product: Product) {
//     this.cartItems.push(product);
//     this.cartSubject.next(this.cartItems);
//     this.cartCountSubject.next(this.cartItems.length); 
//   }

// removeFromCart(productId: number) {
//   this.cartItems = this.cartItems.filter(item => item.id !== productId);
//   this.cartSubject.next(this.cartItems);
//   this.cartCountSubject.next(this.cartItems.length);
// }

//   getCart(): Product[] {
//     return this.cartItems;
//   }

// clearCart() {
//     this.cartItems = [];
//     this.cartSubject.next(this.cartItems);
//     this.cartCountSubject.next(0);
//   }

// To remove duplicate products in cart page

  private cartItems: CartItem[] = [];
  private cartSubject = new BehaviorSubject<CartItem[]>([]);
  private cartCountSubject = new BehaviorSubject<number>(0);

  cart$ = this.cartSubject.asObservable();
  cartCount$ = this.cartCountSubject.asObservable();

addToCart(product: Product) {
    const existingItem = this.cartItems.find(item => item.product.id === product.id);
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      this.cartItems.push({ product, quantity: 1 });
    }
    this.emitCart();
  }

removeOne(productId: number) {
    const item = this.cartItems.find(i => i.product.id === productId);
    if (item) {
      item.quantity -= 1;
      if (item.quantity <= 0) {
        this.cartItems = this.cartItems.filter(i => i.product.id !== productId);
      }
      this.emitCart();
    }
  }

removeItem(productId: number) {
    this.cartItems = this.cartItems.filter(i => i.product.id !== productId);
    this.emitCart();
  }

  clearCart() {
    this.cartItems = [];
    this.emitCart();
  }

private emitCart() {
    this.cartSubject.next(this.cartItems);
    const totalCount = this.cartItems.reduce((sum, item) => sum + item.quantity, 0);
    this.cartCountSubject.next(totalCount);
  }

  constructor() { }
}
