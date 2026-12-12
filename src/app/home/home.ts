import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PlayerSetupService } from '../player-setup';

@Component({
  selector: 'app-home',
  imports: [RouterLink, FormsModule],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home {
  private playerSetup = inject(PlayerSetupService);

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
}