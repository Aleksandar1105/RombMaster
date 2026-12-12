import { AI } from './ai.js';
import { Board } from './board.js';

// Only an isolated structured-cloned snapshot crosses the worker boundary.
// No storage, DOM, skin, scoring or navigation operations run here.
self.onmessage = event => {
  try {
    const {board,difficulty,career}=event.data ?? {};
    const rows=(grid,height,width)=>Array.isArray(grid)&&grid.length===height&&
      grid.every(row=>Array.isArray(row)&&row.length===width);
    if(!board || !Number.isInteger(board.R) || board.R<0 ||
        board.S!==2*board.R+1 || board.C!==board.R || board.D!==board.S+1 ||
        !rows(board.h,board.D,board.S) || !rows(board.v,board.S,board.D) ||
        !rows(board.owner,board.S,board.S) || !Array.isArray(board.score) || board.score.length!==2) {
      throw Error('Invalid AI snapshot');
    }
    const snapshot=Object.assign(Object.create(Board.prototype),board);
    self.postMessage({move:AI.getBestMove(snapshot,difficulty,career)});
  } catch {
    self.postMessage({error:true});
  }
};
