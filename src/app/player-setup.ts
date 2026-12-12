import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class PlayerSetupService {

  playerNames: string[] = ['Player 1', 'Player 2'];

  setPlayers(names: string[]): void {
    this.playerNames = names;
  }

  get playerCount(): number {
    return this.playerNames.length;
  }
}