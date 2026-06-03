import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { ProductService } from '../product.service';
import { ProductComponent } from './product.component';

describe('ProductComponent', () => {
  let component: ProductComponent;
  let fixture: ComponentFixture<ProductComponent>;
  let router: jasmine.SpyObj<Router>;
  let productService: jasmine.SpyObj<ProductService>;
  let queryParams$: BehaviorSubject<Params>;

  beforeEach(async () => {
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    productService = jasmine.createSpyObj<ProductService>('ProductService', ['getProducts']);
    productService.getProducts.and.returnValue(of([]));
    queryParams$ = new BehaviorSubject<Params>({});

    await TestBed.configureTestingModule({
      imports: [ProductComponent],
      providers: [
        { provide: Router, useValue: router },
        { provide: ProductService, useValue: productService },
        { provide: ActivatedRoute, useValue: { queryParams: queryParams$.asObservable() } }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('syncs filters from query params and calls loadProducts', () => {
    const loadSpy = spyOn(component, 'loadProducts');
    queryParams$.next({ category: 'tv', brand: 'lg' });
    component.ngOnInit();
    expect(component.category).toBe('tv');
    expect(component.brand).toBe('lg');
    expect(loadSpy).toHaveBeenCalled();
  });

  it('applyFilters navigates with merged query params and nulls for empty values', () => {
    component.category = 'mobile';
    component.brand = '';
    component.applyFilters();
    expect(router.navigate).toHaveBeenCalledWith([], {
      queryParams: { category: 'mobile', brand: null },
      queryParamsHandling: 'merge'
    });
  });

  it('loadProducts requests products with current filters and updates the list', () => {
    const mockProducts = [
      { id: 1, name: 'Samsung Galaxy S23', category: 'mobile', brand: 'samsung' },
      { id: 2, name: 'iPhone 14', category: 'mobile', brand: 'apple' }
    ];
    productService.getProducts.and.returnValue(of(mockProducts));
    component.category = 'mobile';
    component.brand = 'samsung';
    component.loadProducts();
    expect(productService.getProducts).toHaveBeenCalledWith({ category: 'mobile', brand: 'samsung' });
    expect(component.products).toEqual(mockProducts);
  });

  it('renders product names in the list', () => {
    fixture.detectChanges(); // run ngOnInit and initial binding
    component.products = [
      { id: 3, name: 'Samsung TV', category: 'tv', brand: 'samsung' },
      { id: 4, name: 'LG TV', category: 'tv', brand: 'lg' }
    ];
    fixture.detectChanges();
    const items = Array.from<HTMLElement>(
      fixture.nativeElement.querySelectorAll('li') as NodeListOf<HTMLElement>
    ).map(li => li.textContent?.trim());
    expect(items).toEqual(['Samsung TV', 'LG TV']);
  });
});
