import { Component, input, computed } from '@angular/core';
import { SymbolColor, CellSymbol as BoardCellSymbol } from '../models/board.model';

const GEM_SHAPES: Record<SymbolColor, 'diamond' | 'rhombus' | 'octagon'> = {
  purple: 'rhombus',
  green: 'octagon',
  blue: 'diamond',
  yellow: 'rhombus',
  coral: 'diamond',
  pink: 'octagon'
};

const SYMBOL_COLORS: Record<SymbolColor, string> = {
  blue: '#64acd6',
  green: '#91cda8',
  purple: '#a88cdb',
  yellow: '#f8d48a',
  coral: '#df8580',
  pink: '#edb1d8'
};

@Component({
  selector: 'app-cell-symbol',
  imports: [],
  templateUrl: './cell-symbol.html',
  styleUrl: './cell-symbol.css'
})

export class CellSymbol {
  type = input.required<
    Exclude<BoardCellSymbol, 'cross'> | 'row-arrow' | 'column-arrow' | 'square'
  >();

  color = input<string>('#64acd6');
  shape = input<'diamond' | 'rhombus' | 'octagon'>('diamond');
  arrowDirection = input<'left' | 'right' | 'up' | 'down'>('right');
  points = input<number | null>(null);
  textColor = input<string>('#19384e');
  symbolColor = input<SymbolColor | null>(null);
  puzzleAmount = input<number>(1);
  isUnlocked = input<boolean>(false);

  resolvedShape = computed(() => {
    const symbolColor = this.symbolColor();

    return symbolColor !== null
      ? GEM_SHAPES[symbolColor]
      : this.shape();
  });

  resolvedColor = computed(() => {
    const symbolColor = this.symbolColor();

    if (symbolColor !== null) {
      return SYMBOL_COLORS[symbolColor];
    }

    return this.color();
  });
};
