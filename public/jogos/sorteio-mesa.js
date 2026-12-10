'use strict';
function embaralhaMesa(items) {
  const cards=items.slice();
  for(let i=cards.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]];}
  return cards;
}
if(typeof module!=='undefined')module.exports=embaralhaMesa;
