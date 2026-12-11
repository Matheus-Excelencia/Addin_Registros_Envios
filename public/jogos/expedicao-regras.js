'use strict';
const PokemonExpedicao=(()=>{
  const species={
    bulbasaur:['Bulbasaur','Planta','Chicote de vinha',54,12],charmander:['Charmander','Fogo','Brasa',48,15],
    squirtle:['Squirtle','Água','Jato de água',56,12],pikachu:['Pikachu','Elétrico','Choque do trovão',47,16],
    eevee:['Eevee','Normal','Ataque rápido',55,14],gastly:['Gastly','Fantasma','Lambida',49,16],
    onix:['Onix','Pedra','Lançamento de rocha',64,11],dragonite:['Dragonite','Dragão','Sopro do dragão',68,18]};
  const beats={Planta:['Água','Pedra'],Água:['Fogo','Pedra'],Fogo:['Planta'],Elétrico:['Água'],Pedra:['Fogo'],Dragão:['Dragão']};
  const names=['Bosque do Orvalho','Gruta de Quartzo','Cume da Aurora'];
  const routes=[
    ['###############','#...gg..#..ggX#','#.###...#..g..#','#.g....g...##.#','#...##..gg....#','#S.H...gg..g..#','###############'],
    ['###############','#..g..#..gg..X#','#..#..#..##...#','#gg#...g..#g..#','#..#.###..#...#','#S.Hg...gg....#','###############'],
    ['###############','#...gg..#....X#','#.#..#..#.##..#','#.#.g#.....gg.#','#...g...###...#','#S.H..g...g...#','###############']];
  const habitats=[['pikachu','eevee','bulbasaur'],['onix','gastly','squirtle'],['charmander','pikachu','gastly']];
  const starters=['bulbasaur','charmander','squirtle'];
  function mon(id,level) {const max=species[id][3]+level*4;return {id,level,max,hp:max,pp:10,xp:0};}
  function setup(s) {
    s.phase='pick';s.parties=Array.from({length:s.count},()=>[]);s.active=Array(s.count).fill(0);
    s.zone=0;s.x=1;s.y=5;s.steps=0;s.grass=0;s.wins=0;s.badges=0;s.balls=8;s.potions=3;s.foe=null;s.boss=false;
    s.note=s.solo?'Escolha o primeiro parceiro da expedição.':'Cada treinador escolhe o seu Pokémon.';
  }
  function active(s,p){return s.parties[p][s.active[p]];}
  function alive(s,p){return !!active(s,p)?.hp;}
  function enemy(s,p){for(let d=1;d<=s.count;d+=2){const q=(p+d)%s.count;if(alive(s,q))return q;}return null;}
  function nextAlly(s,p){for(let d=2;d<=s.count;d+=2){const q=(p+d)%s.count;if(alive(s,q))return q;}return null;}
  function center(s) {for(const m of s.parties[0]){m.hp=m.max;m.pp=10;}s.balls=Math.max(5,s.balls);s.potions=Math.max(2,s.potions);}
  function meet(s,boss=false) {
    s.phase='battle';s.boss=boss;
    const list=habitats[s.zone];s.foe=mon(boss?'dragonite':list[Math.floor(Math.random()*list.length)],boss?6:s.zone+1);
    s.note=(boss?'O guardião do cume apareceu! ':'Encontro selvagem! ')+species[s.foe.id][0]+'.';
  }
  function walk(s,a) {
    const delta={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[a.dir];
    if(a.type!=='walk'||!Array.isArray(delta))return false;
    const x=s.x+delta[0],y=s.y+delta[1],tile=routes[s.zone][y]?.[x];if(!tile||tile==='#')return false;
    s.x=x;s.y=y;s.steps++;s.note='';
    if(tile==='H'){center(s);s.note='Posto de campo: equipe recuperada e bolsa reabastecida.';}
    if(tile==='g' && (++s.grass>=4 || Math.random()<.25)){s.grass=0;meet(s);}
    if(tile==='X'){
      if(s.wins<1){s.note='Vença ou capture pelo menos um Pokémon nesta rota para avançar.';return true;}
      if(s.zone===2)meet(s,true);
      else {s.zone++;s.x=1;s.y=5;s.wins=0;s.badges++;s.points[0]+=50;s.note='Nova rota: '+names[s.zone]+'.';}
    }
    return true;
  }
  function strike(attacker,defender,special) {
    const [name,type,skill,,atk]=species[attacker.id],other=species[defender.id][1];
    const effective=special&&beats[type]?.includes(other);
    const resisted=special&&(type===other||beats[other]?.includes(type));
    const factor=effective?1.7:resisted?0.67:1;
    const damage=Math.max(1,Math.round((atk+attacker.level*1.2)*(special?1:.67)*factor*(.90+Math.random()*.2)));
    defender.hp=Math.max(0,defender.hp-damage);if(special)attacker.pp--;
    return name+' usou '+(special?skill:'Investida')+' (−'+damage+' PS).'+(effective?' Super eficaz!':'');
  }
  function adventureWin(s,caught) {
    const user=active(s,0),foe=s.foe;s.wins++;s.points[0]+=caught?35:25;s.phase='map';
    user.xp+=12+foe.level*3;if(user.xp>=20){user.xp-=20;user.level++;user.max+=4;user.hp=Math.min(user.max,user.hp+10);s.note+=' '+species[user.id][0]+' subiu ao nível '+user.level+'!';}
    if(s.boss){s.badges++;s.points[0]+=200;s.done=true;s.note='Dragonite foi vencido. Expedição concluída!';}
    s.foe=null;
  }
  function retaliation(s) {
    const user=active(s,0);s.note+=' '+strike(s.foe,user,s.foe.pp>0&&Math.random()<.5);
    if(!user.hp){
      const next=s.parties[0].findIndex(m=>m.hp>0);
      if(next>=0){s.active[0]=next;s.note+=' Próximo parceiro entrou.';}
      else {s.phase='map';s.x=3;s.y=5;s.foe=null;center(s);s.note+=' Sua equipe voltou ao posto.';}
    }
  }
  function move(s,p,a) {
    if(p!==s.turn)return false;
    if(s.phase==='pick'){
      const pool=s.solo?starters:Object.keys(species);
      if(a.type!=='pick'||!pool.includes(a.id))return false;
      s.parties[p].push(mon(a.id,s.solo?2:5));
      if(p+1<s.count)s.turn++;else{s.turn=0;s.phase=s.solo?'map':'battle';s.note=s.solo?'Entre na grama alta ou siga até o posto.':'Batalha de equipes iniciada!';}
      return true;
    }
    if(a.type==='switch'&&s.solo && Number.isInteger(a.index)&&a.index!==s.active[0]&&s.parties[0][a.index]?.hp>0){
      s.active[0]=a.index;s.note='Vai, '+species[active(s,0).id][0]+'!';if(s.phase==='battle')retaliation(s);return true;
    }
    if(s.phase==='map')return walk(s,a);
    const user=active(s,p),op=s.solo?null:enemy(s,p),foe=s.solo?s.foe:active(s,op);
    if(a.type==='hit' && ['normal','special'].includes(a.skill)){
      if(a.skill==='special'&&!user.pp)return false;
      s.note=strike(user,foe,a.skill==='special');
      if(s.solo){if(!foe.hp)adventureWin(s,false);else retaliation(s);}
      else {
        const next=enemy(s,p);
        if(next===null){s.done=true;s.points=s.points.map((_,i)=>i%2===p%2?100:0);}
        else {const last=s.lastActor??[-1,-1];last[p%2]=p;s.lastActor=last;
          s.turn=last[1-p%2]<0?next:nextAlly(s,last[1-p%2])??next;}
      }
      return true;
    }
    if(!s.solo)return false;
    if(a.type==='escape'&&!s.boss){s.phase='map';s.foe=null;s.note='Você escapou pela trilha.';return true;}
    if(a.type==='potion'&&s.potions>0&&user.hp<user.max){
      s.potions--;user.hp=Math.min(user.max,user.hp+30);s.note='Poção recuperou até 30 PS.';retaliation(s);return true;
    }
    if(a.type==='capture'&&s.balls>0&&!s.boss&&s.parties[0].length<6){
      s.balls--;if(Math.random()<.2+.7*(1-foe.hp/foe.max)){
        s.parties[0].push({...foe});s.note=species[foe.id][0]+' entrou na equipe!';adventureWin(s,true);
      }else{s.note='O Pokémon escapou da Poké Bola.';retaliation(s);}return true;
    }
    return false;
  }
  function view(s,p){
    const op=s.solo?null:enemy(s,s.turn);
    return {phase:s.phase,party:s.parties[p],active:s.active[p],current:active(s,s.turn),foe:s.solo?s.foe:(op===null?null:active(s,op)),
      opponent:op,dir:s.dir||"down",zone:s.zone,x:s.x,y:s.y,wins:s.wins,badges:s.badges,balls:s.balls,potions:s.potions,boss:s.boss};
  }
  return {species,starters,routes,names,setup,move,view};
})();
if(typeof module!=='undefined')module.exports=PokemonExpedicao;
