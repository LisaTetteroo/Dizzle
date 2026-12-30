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

  it.each([
  {
    symbolColor: 'purple',
    fill: '#a88cdb',
    path: 'M20 3 L35 20 L20 37 L5 20 Z'
  },
  {
    symbolColor: 'green',
    fill: '#91cda8',
    path: 'M11 4 H29 L36 11 V29 L29 36 H11 L4 29 V11 Z'
  },
  {
    symbolColor: 'blue',
    fill: '#64acd6',
    path: 'M3 13 L11 5 H29 L37 13 L20 36 Z'
  }
])('should render a $symbolColor gem correctly', ({ symbolColor, fill, path }) => {
  // Arrange
  fixture.componentRef.setInput('symbolColor', symbolColor);

  // Act
  fixture.detectChanges();

  const compiled = fixture.nativeElement as HTMLElement;
  const gemPath = compiled.querySelector('svg path');

  // Assert
  expect(gemPath).not.toBeNull();
  expect(gemPath!.getAttribute('fill')).toBe(fill);
  expect(gemPath!.getAttribute('d')?.replace(/\s+/g, ' ').trim()).toBe(path);
});

  it('should change the lock icon when unlocked', () => {
    // Arrange
    fixture.componentRef.setInput('type', 'lock');
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const lockPath = compiled.querySelector('svg path');
    expect(lockPath).not.toBeNull();
    const lockedPath = lockPath!.getAttribute('d')?.replace(/\s+/g, ' ').trim();
    fixture.componentRef.setInput('isUnlocked', true);
    fixture.detectChanges();

    // Act
    const unlockedLockPath = compiled.querySelector('svg path');
    expect(unlockedLockPath).not.toBeNull();
    const unlockedPath = unlockedLockPath!.getAttribute('d')?.replace(/\s+/g, ' ').trim();

    // Assert
    expect(lockedPath).toBeTruthy();
    expect(unlockedPath).toBeTruthy();
    expect(unlockedPath).not.toBe(lockedPath);
  });
});
