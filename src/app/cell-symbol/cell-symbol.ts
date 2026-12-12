import { Component, input } from '@angular/core';

@Component({
  selector: 'app-cell-symbol',
  imports: [],
  templateUrl: './cell-symbol.html',
  styleUrl: './cell-symbol.css'
})
export class CellSymbol {
  type = input.required<
    'gem' | 'bomb' | 'puzzle' | 'row-arrow' | 'column-arrow'
  >();

  color = input<string>('#64acd6');
  shape = input<'diamond' | 'rhombus' | 'octagon'>('diamond');
  points = input<number | null>(null);
  textColor = input<string>('#19384e');
}