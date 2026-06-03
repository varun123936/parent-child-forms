import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShowMShowLComponent } from './show-m-show-l.component';

describe('ShowMShowLComponent', () => {
  let component: ShowMShowLComponent;
  let fixture: ComponentFixture<ShowMShowLComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ShowMShowLComponent]
    });
    fixture = TestBed.createComponent(ShowMShowLComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
