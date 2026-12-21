import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { PlayerSetupService } from '../player-setup';
import { GameStorage } from '../game-storage';
import { SavedGame } from '../models/game-state.model';
import { LEVEL_CONFIGS } from '../levels/level-registry';


@Component({
  selector: 'app-home',
  imports: [RouterLink, FormsModule],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home {
  private readonly playerSetup = inject(PlayerSetupService);
  private readonly gameStorage = inject(GameStorage);
  private readonly router = inject(Router);

  protected readonly savedGame = this.gameStorage.loadGame();
  protected readonly levelIds = Object.keys(LEVEL_CONFIGS); 

  playerCount = this.playerSetup.playerCount;
  playerNames = [...this.playerSetup.playerNames];

  updatePlayerCount(count: number): void {
    while (this.playerNames.length < count) {
      this.playerNames.push(`Player ${this.playerNames.length + 1}`);
    }

    this.playerNames = this.playerNames.slice(0, count);
    this.playerCount = count;
    this.savePlayers();
  }

  savePlayers(): void {
    this.playerSetup.setPlayers(this.playerNames);
  }

  protected resumeGame(game: SavedGame): void {
    this.playerSetup.setPlayers(game.playerNames);
    this.router.navigate(['/game', game.gameId], {
      state: { resume: true }
    });
  }
}