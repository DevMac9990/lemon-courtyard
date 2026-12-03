/* Pure rules, shared by the Cocos scene and Node tests. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.LemonRules=api;})(typeof window!=='undefined'?window:globalThis,function(){
  'use strict';
  const SIZE=7,TYPES=5;
  function createBoard(random=Math.random){return Array.from({length:SIZE},()=>Array.from({length:SIZE},()=>Math.floor(random()*TYPES)));}
  function groupAt(board,row,col){
    if(row<0||row>=SIZE||col<0||col>=SIZE||board[row][col]==null)return [];
    const type=board[row][col], seen=new Set(),result=[],todo=[[row,col]];
    while(todo.length){const [r,c]=todo.pop(),key=r*SIZE+c;if(r<0||c<0||r>=SIZE||c>=SIZE||seen.has(key)||board[r][c]!==type)continue;seen.add(key);result.push([r,c]);todo.push([r-1,c],[r+1,c],[r,c-1],[r,c+1]);}return result;
  }
  function bestGroup(board){let best=[];const seen=new Set();for(let r=0;r<SIZE;r++)for(let c=0;c<SIZE;c++){if(seen.has(r*SIZE+c))continue;const g=groupAt(board,r,c);g.forEach(([y,x])=>seen.add(y*SIZE+x));if(g.length>best.length)best=g;}return best.length>=2?best:[];}
  function ensurePlayable(board){if(!bestGroup(board).length)board[0][1]=board[0][0];return board;}
  function scoreFor(count){return count<2?10:count*count*5+(count>=5?50:0);}
  function collapse(board,cells,random=Math.random){
    const next=board.map(row=>row.slice()),removed=new Set(cells.map(([r,c])=>r*SIZE+c)),motions=[];
    for(let c=0;c<SIZE;c++){let write=SIZE-1;for(let r=SIZE-1;r>=0;r--){if(!removed.has(r*SIZE+c)){next[write][c]=board[r][c];motions.push({from:r,to:write,col:c,type:board[r][c],fresh:false});write--;}}const gap=write+1;for(let r=write;r>=0;r--){next[r][c]=Math.floor(random()*TYPES);motions.push({from:r-gap,to:r,col:c,type:next[r][c],fresh:true});}}
    return {board:next,motions};
  }
  function shuffled(board,random=Math.random){const values=board.flat();for(let i=values.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[values[i],values[j]]=[values[j],values[i]];}return ensurePlayable(Array.from({length:SIZE},(_,r)=>values.slice(r*SIZE,r*SIZE+SIZE)));}
  return {SIZE,TYPES,createBoard,groupAt,bestGroup,ensurePlayable,scoreFor,collapse,shuffled};
});
