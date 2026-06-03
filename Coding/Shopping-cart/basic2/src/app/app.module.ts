import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { ProductsComponent } from './products/products.component';
import { CartComponent } from './cart/cart.component';
import { HttpClientModule } from '@angular/common/http';
import { CartIconComponent } from './cart-icon/cart-icon.component';
import { FilterComponent } from './filter/filter.component';
import { FormsModule } from '@angular/forms';
import { ThemeSwitchComponent } from './theme-switch/theme-switch.component';
import { ShowMShowLComponent } from './show-m-show-l/show-m-show-l.component';
import { ToolTipDirective } from './directives/tool-tip.directive';

@NgModule({
  declarations: [
    AppComponent,
    ProductsComponent,
    CartComponent,
    CartIconComponent,
    FilterComponent,
    ThemeSwitchComponent,
    ShowMShowLComponent,
    ToolTipDirective
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
