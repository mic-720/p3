// Presentation boundary for the allowed-moves display and the "why this hint is permitted" line.
// Pure functions: they read the board and state, return display data, and never change the state.
// Legal moves come from allowedActions() in rules.ts; nothing here recomputes legality.
import { allowedActions, type Board, type Direction, type GameState } from './rules.js';

export interface AllowedMovesView {
  directions: Direction[];
  text: string;
}

// The moves the rules permit from this state, in N/E/S/W order, with a sentence for the page.
export function allowedMovesView(board: Board, state: GameState): AllowedMovesView {
  const directions = allowedActions(board, state).map((action) => action.direction);
  const text = directions.length === 0
    ? 'No moves are permitted in this state.'
    : `Permitted moves: ${directions.join(', ')}.`;
  return { directions, text };
}

// Explains why an offered direction is permitted from this state, or returns null when it is not
// in the permitted list (the caller must then not show the hint as a suggestion).
export function permittedHintReason(board: Board, state: GameState, direction: Direction): string | null {
  const permitted = allowedActions(board, state).some((action) => action.direction === direction);
  if (!permitted) return null;
  const { x, y } = state.position;
  return `${capitalise(direction)} is permitted from (${x}, ${y}): the rules accept it, so the move is legal. `
    + 'Showing this hint does not use a move.';
}

function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
