import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterOutlet, NavigationEnd, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';


@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.css'
})

export class App {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly activeLevelId = toSignal(
    this.router.events.pipe(
    filter(event => event instanceof NavigationEnd),
     map(() => this.getActiveLevelId())
    ),
    { initialValue: null }
  )

  private getActiveLevelId(): string | null {
    return this.route.firstChild?.snapshot.paramMap.get('id') ?? null;
  }
}
