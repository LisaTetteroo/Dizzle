import { Component, input, computed } from '@angular/core';
import { GemType, SymbolColor } from '../models/board.model';

const GEM_APPEARANCES: Record<GemType, {
  shape: 'diamond' | 'rhombus' | 'octagon';
  color: string;
}> = {
  1: { shape: 'rhombus', color: '#a88cdb' },
  2: { shape: 'octagon', color: '#91cda8' },
  3: { shape: 'diamond', color: '#64acd6' }
};

const SYMBOL_COLORS: Record<SymbolColor, string> = {
  blue: '#64acd6',
  green: '#91cda8'
};

@Component({
  selector: 'app-cell-symbol',
  imports: [],
  templateUrl: './cell-symbol.html',
  styleUrl: './cell-symbol.css'
})
export class CellSymbol {
  type = input.required<
    'gem' | 'bomb' | 'puzzle' | 'row-arrow' | 'column-arrow' | 'key' | 'lock' | 'rocket' | 'planet' | 'flag'
  >();

  gemType = input<GemType | null>(null);
  color = input<string>('#64acd6');
  shape = input<'diamond' | 'rhombus' | 'octagon'>('diamond');
  arrowDirection = input<'left' | 'right'>('right');
  points = input<number | null>(null);
  textColor = input<string>('#19384e');
  symbolColor = input<SymbolColor | null>(null);
  puzzleAmount = input<number>(1);
  isUnlocked = input<boolean>(false);

  resolvedShape = computed(() => {
    const gemType = this.gemType();

    return gemType !== null
      ? GEM_APPEARANCES[gemType].shape
      : this.shape();
  });

  resolvedColor = computed(() => {
    const gemType = this.gemType();
    const symbolColor = this.symbolColor();

    if (gemType !== null) {
      return GEM_APPEARANCES[gemType].color
    }

    if (symbolColor !== null) {
      return SYMBOL_COLORS[symbolColor];
    }

    return this.color();
  });
}