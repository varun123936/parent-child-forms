import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { ProductService } from './product.service';

describe('ProductService', () => {
  let service: ProductService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProductService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('returns all products when no filters are provided', async () => {
    const result = await firstValueFrom(service.getProducts({}));
    expect(result.length).toBe(4);
  });

  it('filters by category only', async () => {
    const result = await firstValueFrom(service.getProducts({ category: 'tv' }));
    expect(result.map(p => p.name)).toEqual(['Samsung TV', 'LG TV']);
  });

  it('filters by brand only', async () => {
    const result = await firstValueFrom(service.getProducts({ brand: 'samsung' }));
    expect(result.map(p => p.name)).toEqual(['Samsung Galaxy S23', 'Samsung TV']);
  });

  it('filters by both category and brand together', async () => {
    const result = await firstValueFrom(service.getProducts({ category: 'mobile', brand: 'apple' }));
    expect(result.length).toBe(1);
    expect(result[0].name).toBe('iPhone 14');
  });

  it('getAllProducts returns the full list', () => {
    const result = service.getAllProducts();
    expect(result.length).toBe(4);
  });
});
