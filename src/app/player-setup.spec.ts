import { TestBed } from '@angular/core/testing';
import { PlayerSetup } from './player-setup';

describe('PlayerSetup', () => {
  let service: PlayerSetup;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PlayerSetup);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
