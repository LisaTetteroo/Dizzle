import { TestBed } from '@angular/core/testing';
import { PlayerSetupService } from '../player-setup';
import { describe, beforeEach, it, expect } from 'vitest';

describe('PlayerSetupService', () => {
  let service: PlayerSetupService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PlayerSetupService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
