import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CATFormComponent } from './catform.component';

describe('CATFormComponent', () => {
  let component: CATFormComponent;
  let fixture: ComponentFixture<CATFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CATFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CATFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
