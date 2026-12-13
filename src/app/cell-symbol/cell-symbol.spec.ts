import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CellSymbol } from './cell-symbol';
import { describe, beforeEach, it, expect } from 'vitest';

describe('CellSymbol', () => {
  let component: CellSymbol;
  let fixture: ComponentFixture<CellSymbol>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CellSymbol],
    }).compileComponents();

    fixture = TestBed.createComponent(CellSymbol);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('type', 'gem')
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
