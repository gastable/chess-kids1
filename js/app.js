var game=new Chess(),selected=null,lang=localStorage.getItem('chess_lang')||'zh',xp=parseInt(localStorage.getItem('chess_xp')||'0'),mode='game',puzzle=null,playMode='white';
var flashMsg='',hintSq=null,botSeq=0,sfSeq=-1,solvedSet={};try{(JSON.parse(localStorage.getItem('chess_solved')||'[]')).forEach(function(id){solvedSet[id]=1})}catch(e){solvedSet={}}
function saveProgress(){localStorage.setItem('chess_solved',JSON.stringify(Object.keys(solvedSet)));localStorage.setItem('chess_cur',curP)}
function solvedCount(){return allP.filter(function(st){return solvedSet[st.id]}).length}
var gameLevel=1,xpAwarded=false,solvedFirst=false;var heroOn=false,hero=null,lastWinXp=0,gameCounted=false;
var pieces={w:{k:'♔',q:'♕',r:'♖',b:'♗',n:'♘',p:'♙'},b:{k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'}};var undosLeft=1;
var puzzles=[{fen:'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 1',sol:'h5f7',zh:'一步將殺',en:'Mate in 1'},{fen:'6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1',sol:'e1e8',zh:'底線殺',en:'Back-rank mate'}];
function t(z,e){return lang=='zh'?z:e}
var COIN='<span class="coin" role="img" aria-label="coin"></span>';var LOCK='<svg class="lockIco" viewBox="0 0 24 24" aria-label="locked"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="#5B3A1A" stroke-width="2.6"/><rect x="4.5" y="10" width="15" height="10.5" rx="2" fill="#7C4A21" stroke="#3A2410" stroke-width="1.6"/><circle cx="12" cy="15.2" r="2.1" fill="#FBF3E4"/></svg>';
function serialOf(st){return (st._cat=='defense'?'D':'A')+('00'+st._serial).slice(-3)}
function puzzleLabel(st){var ttl=t(st.title.zh,st.title.en);var generic=/^第\d+題$/.test(ttl)||/^Puzzle \d+$/.test(ttl);return generic?serialOf(st):serialOf(st)+' '+ttl}
function nextPuzzleIdx(cat,cur){var idxs=[];catLists[cat].forEach(function(u){u.items.forEach(function(st){idxs.push(st._idx)})});if(!idxs.length)return -1;for(var i=0;i<idxs.length;i++){if(idxs[i]>cur)return idxs[i]}return idxs[0]}
function levelLocked(){return mode=='game'&&playMode!='two'&&game.history().length>0&&!game.game_over()}
function maybeAwardXp(){if(mode!='game'||playMode=='two'||xpAwarded||!game.in_checkmate())return;var winner=game.turn()=='w'?'b':'w';var pc=playMode=='black'?'b':'w';if(winner!=pc)return;xpAwarded=true;lastWinXp=heroOn?heroWinXp(gameLevel):gameLevel*10;xp+=lastWinXp;localStorage.setItem('chess_xp',xp);if(heroOn){heroSyncXp();heroCheckQuests();heroSave()}}
function humanTurn(){return mode=='puzzle'||playMode=='two'||(playMode=='white'&&game.turn()=='w')||(playMode=='black'&&game.turn()=='b')}
function botTurn(){return mode=='game'&&((playMode=='white'&&game.turn()=='b')||(playMode=='black'&&game.turn()=='w'))}
function modeLabel(){return playMode=='two'?t('雙人對戰','2 Players'):playMode=='black'?t('單人執黑','Play Black'):t('單人執白','Play White')}
function startGame(pm){botSeq++;playMode=pm;mode='game';game.reset();selected=null;flashMsg='';hintSq=null;xpAwarded=false;gameCounted=false;gameLevel=parseInt(document.getElementById('level').value)||1;undosLeft=gameLevel;document.getElementById('solvedModal').hidden=true;render();if(botTurn()&&!game.game_over())setTimeout(bot,300)}
function render(){var b=document.getElementById('board');b.innerHTML='';var pos=game.board();var moves=selected?game.moves({square:selected,verbose:true}):[];
var flipped=(mode=='game'&&playMode=='black');
for(var r=0;r<8;r++)for(var f=0;f<8;f++){var file=flipped?7-f:f,rank=flipped?r+1:8-r;var sq='abcdefgh'[file]+rank;var d=document.createElement('div');d.className='sq '+(((file+rank)%2==0)?'light':'dark');d.dataset.sq=sq;var p=pos[8-rank][file];if(p){var img=document.createElement('img');img.src='./pieces/cburnett/'+p.color+p.type.toUpperCase()+'.svg';img.style.width='92%';img.style.height='92%';img.draggable=false;if(mode=='game'&&playMode=='two'&&game.turn()=='b')img.className='rot180';d.appendChild(img);}
if(f==0){var cr=document.createElement('span');cr.className='coord rank';cr.textContent=rank;d.appendChild(cr)}if(r==7){var cf=document.createElement('span');cf.className='coord file';cf.textContent='abcdefgh'[file];d.appendChild(cf)}
if(selected==sq)d.classList.add('sel');if(hintSq==sq)d.classList.add('hintSq');var mvTo=null;for(var mi=0;mi<moves.length;mi++){if(moves[mi].to==sq){mvTo=moves[mi];break}}if(mvTo)d.classList.add(mvTo.captured||mvTo.flags.indexOf('e')>=0?'cap':'dot');
d.onclick=function(){clickSq(this.dataset.sq)};b.appendChild(d);}
document.getElementById('title').textContent=t('西洋棋戰術道場','Chess Tactics Studio');
document.getElementById('langBtn').textContent=lang=='zh'?'EN':'繁中';
document.getElementById('xp').innerHTML='XP '+xp+(heroOn?' · '+COIN+' '+hero.coins+' '+t('金幣','coins'):'')+' · '+t('悔棋','Undos')+' '+((mode=='game'&&playMode=='two')?t('不限','∞'):undosLeft);
document.getElementById('attackBtn').textContent=t('進攻謎題','Attack Puzzles');document.getElementById('defenseBtn').textContent=t('防守謎題','Defense Puzzles');
document.getElementById('newBtn').textContent=t('新對局','New Game');document.getElementById('undoBtn').textContent=t('悔棋','Undo');document.getElementById('hintBtn').textContent=t('提示','Hint');document.getElementById('parentBtn').textContent=t('家長區','Parent');if(heroOn){document.getElementById('heroBtn').innerHTML=t('英雄','Hero')+' '+COIN+hero.coins+' '+t('金幣','coins');heroRenderStage()}
var mb={white:'modeWhiteBtn',black:'modeBlackBtn',two:'modeTwoBtn'};for(var k in mb){var e=document.getElementById(mb[k]);e.textContent=k=='two'?t('雙人對戰','2 Players'):k=='black'?t('單人執黑','Play Black'):t('單人執白','Play White');e.className=(mode=='game'&&playMode==k)?'active':''}
document.getElementById('level').disabled=levelLocked();
if(!document.getElementById('solvedModal').hidden){document.getElementById('solvedTitle').textContent=t('成功解題！','Puzzle Solved!');document.getElementById('solvedMsg').innerHTML=(puzzle?puzzleLabel(puzzle)+' · ':'')+(solvedFirst?t('+10 XP +10 '+COIN,'+10 XP +10 coins'):t('已解過，+1 '+COIN,'Already solved, +1 coin'));document.getElementById('solvedNextBtn').textContent=t('下一題','Next Puzzle');document.getElementById('solvedHomeBtn').textContent=t('回首頁','Home')}
if(!document.getElementById('catalogModal').hidden)renderCatalog();
if(heroOn)heroOnGameEnd();var s='';if(flashMsg)s=flashMsg;else if(mode=='puzzle')s=puzzle?puzzleLabel(puzzle):'';
else if(game.in_checkmate())s=modeLabel()+' · '+t('將殺！'+(game.turn()=='w'?'黑方勝':'白方勝'),'Checkmate! '+(game.turn()=='w'?'Black wins':'White wins'))+(xpAwarded?' +'+lastWinXp+' XP'+(heroOn?' +'+lastWinXp+' '+COIN:''):'');
else if(game.in_draw())s=modeLabel()+' · '+t('和棋','Draw');
else{var turnTxt=botTurn()?t(game.turn()=='w'?'白方思考':'黑方思考',(game.turn()=='w'?'White':'Black')+' thinking'):t(game.turn()=='w'?'白方走':'黑方走',(game.turn()=='w'?'White':'Black')+' to move');s=modeLabel()+' · '+turnTxt+(game.in_check()?t(' · 將軍！',' · Check!'):'')}
document.getElementById('status').innerHTML=s;}
function clickSq(sq){if(mode=='game'&&(!humanTurn()||game.game_over()))return;var p=game.get(sq);
if(selected){var mv=game.move({from:selected,to:sq,promotion:'q'});if(mv){selected=null;var wasPuzzle=(mode=='puzzle');if(!wasPuzzle){flashMsg='';hintSq=null}if(mode=='puzzle'){if(mv.from+mv.to==puzzle.solution[pStep]){pStep++;pWrong=0;hintSq=null;if(pStep>=puzzle.solution.length){finishPuzzle();}else{var opp=puzzle.solution[pStep];game.move({from:opp.slice(0,2),to:opp.slice(2,4),promotion:'q'});pStep++;if(pStep>=puzzle.solution.length){finishPuzzle();}else flashMsg=t('對！繼續','Correct! Keep going');}}else{pWrong++;game.undo();if(pWrong>=2){hintSq=puzzle.solution[pStep].slice(0,2);flashMsg=t('提示：框起來的棋子先走','Hint: move the outlined piece');}else{hintSq=null;flashMsg=t('再想想','Try again');}}}if(!wasPuzzle)maybeAwardXp();render();if(!wasPuzzle&&botTurn()&&!game.game_over())setTimeout(bot,300);return;}}
if(p&&p.color==game.turn())selected=sq;else selected=null;render();}

var sfWorker=null,sfReady=false;
function initSF(){try{sfWorker=new Worker('./vendor/stockfish.js');sfWorker.onmessage=function(e){var m=e.data;if(typeof m=='string'&&m.indexOf('bestmove')==0){var u=m.split(' ')[1];if(sfSeq==botSeq&&botTurn()&&u&&u!='(none)'){game.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'});flashMsg='';hintSq=null;maybeAwardXp();render();}}if(m=='uciok')sfReady=true;};sfWorker.postMessage('uci');}catch(e){sfWorker=null}}
initSF();
function bot(){if(!botTurn()||game.game_over())return;var seq=++botSeq;var lv0=gameLevel;if(lv0>=3&&sfWorker){sfSeq=seq;var skill=[0,0,0,0,4,8,11,14,16,18,20][lv0],depth=[0,0,0,1,3,5,6,8,9,10,10][lv0];sfWorker.postMessage('setoption name Skill Level value '+skill);sfWorker.postMessage('position fen '+game.fen());sfWorker.postMessage('go depth '+depth);return;}var ms=game.moves({verbose:true});if(!ms.length)return;var lv=gameLevel;var caps=ms.filter(function(m){return m.captured});var mv;
if(lv==1)mv=(caps.length&&Math.random()<0.3)?caps[Math.floor(Math.random()*caps.length)]:ms[Math.floor(Math.random()*ms.length)];
else{var val={p:1,n:3,b:3,r:5,q:9,k:0};ms.sort(function(a,b){return (b.captured?val[b.captured]:0)-(a.captured?val[a.captured]:0)});mv=ms[Math.floor(Math.random()*Math.min(lv,ms.length))];}
game.move(mv);flashMsg='';hintSq=null;maybeAwardXp();render();}
document.getElementById('newBtn').onclick=function(){startGame(playMode)};
document.getElementById('modeWhiteBtn').onclick=function(){startGame('white')};
document.getElementById('modeBlackBtn').onclick=function(){startGame('black')};
document.getElementById('modeTwoBtn').onclick=function(){startGame('two')};
document.getElementById('undoBtn').onclick=function(){if(mode!='game')return;botSeq++;selected=null;flashMsg='';hintSq=null;
if(playMode=='two'){if(game.history().length)game.undo();render();return}
var pc=playMode=='black'?'b':'w';var hist=game.history({verbose:true});
if(!hist.some(function(m){return m.color==pc})){flashMsg=t('還沒有你的棋步可以悔','Nothing to undo yet');render();return}
if(undosLeft<=0){flashMsg=t('悔棋次數用完了','No undos left');render();return}
undosLeft--;var undone=0;while(game.history().length){var m=game.undo();if(m&&m.color==pc)undone++;if(undone>=1&&game.turn()==pc)break}
render()};document.getElementById('level').onchange=function(){if(levelLocked()){this.value=String(gameLevel);render();return}gameLevel=parseInt(this.value)||1;undosLeft=gameLevel;render()};
document.getElementById('hintBtn').onclick=function(){if(mode=='puzzle'&&puzzle&&pStep<puzzle.solution.length){hintSq=puzzle.solution[pStep].slice(0,2);flashMsg=t('提示：框起來的棋子先走','Hint: move the outlined piece');render();return}if(mode=='game'&&humanTurn()&&!game.game_over()){var ms=game.moves({verbose:true});if(ms.length){selected=ms[0].from;hintSq=ms[0].from;flashMsg=t('提示：','Hint: ')+ms[0].from+' → '+ms[0].to;render()}}};
document.getElementById('langBtn').onclick=function(){lang=lang=='zh'?'en':'zh';localStorage.setItem('chess_lang',lang);render()};
var pIdx=0,pStep=0,pWrong=0,curP=-1,catPage=0,catCat='attack';var allP=[],catUnits=[],catLists={attack:[],defense:[]};
if(window.CHESS_CURRICULUM)CHESS_CURRICULUM.forEach(function(u){var items=[];var cat=/^防守/.test(u.title.zh)?'defense':'attack';u.lessons.forEach(function(l){l.steps.forEach(function(st){if(st.solution.length){st._idx=allP.length;st._unit=catUnits.length;st._cat=cat;st._serial=catLists[cat].reduce(function(n,uu){return n+uu.items.length},0)+items.length+1;allP.push(st);items.push(st)}})});var unit={title:u.title,items:items,cat:cat,catPage:catLists[cat].length};catUnits.push(unit);catLists[cat].push(unit)});
function startPuzzle(i){botSeq++;if(allP[i]){var _u=catUnits[allP[i]._unit];if(_u){catCat=_u.cat;catPage=_u.catPage;saveCatPage()}}document.getElementById('solvedModal').hidden=true;mode='puzzle';curP=i;puzzle=allP[i];pIdx=i+1;pStep=0;pWrong=0;flashMsg='';hintSq=null;puzzle.zh=puzzle.title.zh;puzzle.en=puzzle.title.en;puzzle.sol=puzzle.solution[0];game.load(puzzle.fen);selected=null;saveProgress();render()}
function finishPuzzle(){solvedFirst=!solvedSet[puzzle.id];if(solvedFirst){solvedSet[puzzle.id]=1;xp+=10;localStorage.setItem('chess_xp',xp)}if(heroOn)heroOnPuzzleSolved(solvedFirst);pIdx=curP+1;saveProgress();flashMsg='';selected=null;hintSq=null;document.getElementById('solvedModal').hidden=false;render()}
document.getElementById('solvedNextBtn').onclick=function(){var cat=puzzle?puzzle._cat:'attack';var nxt=nextPuzzleIdx(cat,curP);if(nxt>=0)startPuzzle(nxt)};
document.getElementById('solvedHomeBtn').onclick=function(){document.getElementById('solvedModal').hidden=true;mode='game';game.reset();selected=null;hintSq=null;flashMsg='';xpAwarded=false;gameCounted=false;gameLevel=parseInt(document.getElementById('level').value)||1;undosLeft=gameLevel;render();if(botTurn()&&!game.game_over())setTimeout(bot,300)};
(function(){var sc=parseInt(localStorage.getItem('chess_cur'));if(!isNaN(sc)&&sc>=0&&sc<allP.length){curP=sc;pIdx=sc+1}})();

function renderCatalog(){var unitsList=catLists[catCat];var u=unitsList[catPage];if(!u)return;document.getElementById('catalogTitle').textContent=catCat=='defense'?t('防守謎題目錄','Defense Puzzles'):t('進攻謎題目錄','Attack Puzzles');
document.getElementById('catalogUnit').textContent=t(u.title.zh,u.title.en)+(lang=='zh'?'（'+u.items.length+'題）':' ('+u.items.length+' puzzles)');
var list=document.getElementById('catalogList');list.innerHTML='';
u.items.forEach(function(st){var b=document.createElement('button');b.textContent=(solvedSet[st.id]?'✓ ':'')+puzzleLabel(st);if(st._idx==curP)b.className='cur';b.onclick=function(){document.getElementById('catalogModal').hidden=true;startPuzzle(st._idx)};list.appendChild(b)});
document.getElementById('catalogPage').textContent=(catPage+1)+' / '+unitsList.length;
var prev=document.getElementById('catalogPrev'),next=document.getElementById('catalogNext');
prev.textContent=t('上一頁','Prev');next.textContent=t('下一頁','Next');prev.disabled=catPage<=0;next.disabled=catPage>=unitsList.length-1;
document.getElementById('catalogNextPuzzle').textContent=t('下一題','Next Puzzle');document.getElementById('catalogClose').textContent=t('關閉','Close')}
var catPages={attack:0,defense:0};try{var _cp=JSON.parse(localStorage.getItem('chess_catpage')||'{}');if(typeof _cp.attack=='number')catPages.attack=_cp.attack;if(typeof _cp.defense=='number')catPages.defense=_cp.defense}catch(e){}
function saveCatPage(){catPages[catCat]=catPage;localStorage.setItem('chess_catpage',JSON.stringify(catPages))}
function openCatalog(cat){catCat=cat;catPage=Math.max(0,Math.min(catLists[cat].length-1,catPages[cat]||0));document.getElementById('catalogModal').hidden=false;renderCatalog()}
document.getElementById('attackBtn').onclick=function(){openCatalog('attack')};
document.getElementById('defenseBtn').onclick=function(){openCatalog('defense')};
document.getElementById('catalogNextPuzzle').onclick=function(){document.getElementById('catalogModal').hidden=true;var nxt=nextPuzzleIdx(catCat,curP);if(nxt>=0)startPuzzle(nxt)};
document.getElementById('catalogPrev').onclick=function(){if(catPage>0){catPage--;saveCatPage();renderCatalog()}};
document.getElementById('catalogNext').onclick=function(){if(catPage<catLists[catCat].length-1){catPage++;saveCatPage();renderCatalog()}};
document.getElementById('catalogClose').onclick=function(){document.getElementById('catalogModal').hidden=true};
if('serviceWorker' in navigator&&location.protocol=='https:')navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
render();

var parentStage='pin';
function parentEl(id){return document.getElementById(id)}
function closeParent(){parentEl('parentModal').hidden=true;parentStage='pin';parentEl('parentPin').value='';parentEl('importText').value='';parentEl('importText').hidden=true;parentEl('parentActions').hidden=true;parentEl('parentSettings').hidden=true;parentEl('parentPin').hidden=false;parentEl('parentOk').hidden=false}
document.getElementById('parentBtn').onclick=function(){parentStage='pin';parentEl('parentTitle').textContent=t('家長區','Parent Area');parentEl('parentMsg').textContent=t('輸入家長 PIN','Enter parent PIN');parentEl('exportBtn').textContent=t('匯出進度','Export');parentEl('importBtn').textContent=t('匯入進度','Import');parentEl('resetBtn').textContent=t('重置進度','Reset');parentEl('parentOk').textContent=t('確定','OK');parentEl('parentClose').textContent=t('關閉','Close');parentEl('parentXpLabel').textContent=t('設定 XP','Set XP');parentEl('parentSolvedLabel').textContent=t('設定已解題數（全球題數）','Set solved count (global)');parentEl('applyProgressBtn').textContent=t('套用','Apply');parentEl('parentXp').value=xp;parentEl('parentSolved').value=solvedCount();parentEl('parentModal').hidden=false;parentEl('parentPin').focus()};
parentEl('parentClose').onclick=closeParent;
parentEl('parentOk').onclick=function(){if(parentStage=='pin'){if(parentEl('parentPin').value!='1228'){parentEl('parentMsg').textContent=t('PIN 錯誤','Wrong PIN');return}parentStage='menu';parentEl('parentPin').hidden=true;parentEl('parentActions').hidden=false;parentEl('parentSettings').hidden=false;parentEl('parentXp').value=xp;parentEl('parentSolved').value=solvedCount();parentEl('parentOk').hidden=true;parentEl('parentMsg').textContent=t('選擇操作','Choose an action');}else if(parentStage=='import'){try{var o=JSON.parse(parentEl('importText').value);xp=Math.max(0,parseInt(o.xp)||0);lang=o.lang=='en'?'en':'zh';solvedSet={};if(Array.isArray(o.solved))o.solved.forEach(function(id){if(allP.some(function(st){return st.id==id}))solvedSet[id]=1});var ic=parseInt(o.cur);curP=(!isNaN(ic)&&ic>=0&&ic<allP.length)?ic:-1;pIdx=curP+1;localStorage.setItem('chess_xp',xp);localStorage.setItem('chess_lang',lang);saveProgress();
if(heroOn){if(o.hero&&typeof o.hero.coins=='number'){hero=o.hero;var hd=heroDefault();for(var hk in hd)if(hero[hk]==undefined)hero[hk]=hd[hk];heroMigrate();heroDailyReset();heroSyncXp()}else{hero.coins=xp;hero.convertedXp=xp}heroSave()}parentEl('parentXp').value=xp;parentEl('parentSolved').value=solvedCount();render();parentEl('parentMsg').textContent=t('匯入完成','Imported');parentStage='menu';parentEl('importText').hidden=true;parentEl('parentActions').hidden=false;parentEl('parentSettings').hidden=false;parentEl('parentOk').hidden=true;}catch(e){parentEl('parentMsg').textContent=t('格式錯誤','Invalid format')}}else if(parentStage=='reset'){xp=0;solvedSet={};curP=-1;pIdx=0;localStorage.setItem('chess_xp',0);saveProgress();if(heroOn){hero=heroDefault();heroDailyReset();heroSave()}parentEl('parentXp').value=0;parentEl('parentSolved').value=0;render();parentEl('parentMsg').textContent=t('已重置','Reset complete');parentStage='menu';parentEl('parentActions').hidden=false;parentEl('parentSettings').hidden=false;parentEl('parentOk').hidden=true;}};
parentEl('exportBtn').onclick=function(){var data=JSON.stringify({xp:xp,lang:lang,solved:Object.keys(solvedSet),cur:curP,hero:heroOn?hero:undefined});parentEl('importText').value=data;parentEl('importText').hidden=false;parentEl('parentMsg').textContent=t('備份 JSON 已顯示，也會下載檔案','Backup JSON shown and downloaded');var a=document.createElement('a');a.href='data:application/json;charset=utf-8,'+encodeURIComponent(data);a.download='chess-progress.json';document.body.appendChild(a);a.click();a.remove();};
parentEl('importBtn').onclick=function(){parentStage='import';parentEl('parentActions').hidden=true;parentEl('parentSettings').hidden=true;parentEl('importText').value='';parentEl('importText').hidden=false;parentEl('parentOk').hidden=false;parentEl('parentMsg').textContent=t('貼上備份 JSON 後按確定','Paste backup JSON, then OK')};
parentEl('resetBtn').onclick=function(){parentStage='reset';parentEl('parentActions').hidden=true;parentEl('parentSettings').hidden=true;parentEl('parentOk').hidden=false;parentEl('parentMsg').textContent=t('確定重置進度？按確定執行','Reset progress? Press OK to confirm')};
parentEl('applyProgressBtn').onclick=function(){xp=Math.max(0,parseInt(parentEl('parentXp').value)||0);var n=parseInt(parentEl('parentSolved').value)||0;n=Math.max(0,Math.min(allP.length,n));solvedSet={};for(var i=0;i<n;i++)solvedSet[allP[i].id]=1;curP=n>0?n-1:-1;pIdx=n;localStorage.setItem('chess_xp',xp);saveProgress();if(heroOn){heroSyncXp();heroCheckQuests();heroSave()}parentEl('parentXp').value=xp;parentEl('parentSolved').value=n;parentEl('parentMsg').textContent=t('已套用：XP '+xp+'，已解 '+n+' 題','Applied: XP '+xp+', solved '+n);render()};

// ===== Hero equipment system (purely cosmetic) =====
var heroOn=typeof HERO_ITEMS!='undefined';
var hero=null,heroFilter='all',heroTryOn=null,lastWinXp=0,gameCounted=false;
function heroToday(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function heroDefault(){return{coins:0,convertedXp:0,owned:[],equipped:{},capeRefunded:false,bestLevel:0,games:0,wins:0,winsByDay:{},daily:{date:'',solved:0,games:0,firstSolve:false,firstWin:false,claimed:[]},claimed:[],streak:{last:'',count:0}}}
function heroSave(){if(heroOn)localStorage.setItem('chess_hero',JSON.stringify(hero))}
function heroLoad(){
 if(!heroOn)return;
 try{hero=JSON.parse(localStorage.getItem('chess_hero')||'null')}catch(e){hero=null}
 if(!hero||typeof hero.coins!='number'){hero=heroDefault();hero.coins=xp;hero.convertedXp=xp}
 var d=heroDefault();for(var k in d)if(hero[k]==undefined)hero[k]=d[k];
 heroMigrate();heroDailyReset();heroSyncXp();heroSave();
}
function heroMigrate(){
 if(!heroOn||!hero)return;
 if(!hero.capeRefunded){
  var refund=0;
  ['cape_red','cape_star'].forEach(function(id){
   if(hero.owned.indexOf(id)>=0)refund+=HERO_CAPE_REFUND[id];
   hero.owned=hero.owned.filter(function(x){return x!=id});
   if(hero.equipped.cape==id)delete hero.equipped.cape;
  });
  hero.coins+=refund;hero.capeRefunded=true;
 }
 delete hero.equipped.cape;
 hero.owned=hero.owned.filter(function(id){return !!heroItem(id)});
 ['right','left','head','body','pet'].forEach(function(s){
  if(hero.equipped[s]&&(!heroItem(hero.equipped[s])||heroItem(hero.equipped[s]).slot!=s))delete hero.equipped[s];
 });
}
function heroDailyReset(){
 var today=heroToday();
 if(hero.daily.date!=today){
  var y=new Date();y.setDate(y.getDate()-1);
  var yStr=y.getFullYear()+'-'+(y.getMonth()+1)+'-'+y.getDate();
  hero.streak.count=(hero.streak.last==yStr)?hero.streak.count+1:1;
  hero.streak.last=today;
  hero.daily={date:today,solved:0,games:0,firstSolve:false,firstWin:false,claimed:[]};
  for(var d in hero.winsByDay)if(d!=today)delete hero.winsByDay[d];
 }
}
function heroSyncXp(){if(!heroOn)return;if(xp>hero.convertedXp)hero.coins+=xp-hero.convertedXp;hero.convertedXp=xp}
function heroAddCoins(n){if(!heroOn||!n)return;hero.coins+=n;heroSave()}
function heroItem(id){for(var i=0;i<HERO_ITEMS.length;i++)if(HERO_ITEMS[i].id==id)return HERO_ITEMS[i];return null}
function heroUnlocked(it){
 if(it.reqLevel&&hero.bestLevel<it.reqLevel)return false;
 if(it.reqSolved&&solvedCount()<it.reqSolved)return false;
 return true;
}
function heroReqText(it){
 if(it.reqLevel)return t('贏過 Lv.'+it.reqLevel+' 解鎖','Beat Lv.'+it.reqLevel+' to unlock');
 if(it.reqSolved)return t('解 '+it.reqSolved+' 題解鎖','Solve '+it.reqSolved+' puzzles to unlock');
 return '';
}
function heroTitles(){
 var out=[];
 HERO_SETS.forEach(function(s){if(s.items.every(function(id){return hero.owned.indexOf(id)>=0}))out.push(t(s.zh,s.en))});
 return out;
}
function heroAuraRoute(equipped){
 for(var i=0;i<HERO_SETS.length;i++){var s=HERO_SETS[i];
  if(s.items.every(function(id){var it=heroItem(id);return equipped[it.slot]==id}))return s.route}
 return null;
}
function heroAuraOn(equipped){return !!heroAuraRoute(equipped)}
function heroCheckQuests(){
 if(!heroOn)return;
 var stats={solved:solvedCount(),wins:hero.wins,games:hero.games,owned:hero.owned.length,streak:hero.streak.count};
 var msgs=[];
 HERO_QUESTS.concat(HERO_MILESTONES).forEach(function(q){
  if(hero.claimed.indexOf(q.id)>=0)return;
  var m=q.check.match(/(\w+)>=(\d+)/);
  if(m&&stats[m[1]]>=parseInt(m[2])){hero.claimed.push(q.id);hero.coins+=q.coins;msgs.push(t(q.zh,q.en)+' +'+q.coins+' '+COIN)}
 });
 // daily quests
 var dq=[{id:'d_solve3',coins:30,ok:hero.daily.solved>=3,zh:'今日解 3 題',en:'Solve 3 puzzles today'},
         {id:'d_game1',coins:20,ok:hero.daily.games>=1,zh:'今日下完 1 局',en:'Finish 1 game today'}];
 dq.forEach(function(q){
  if(q.ok&&hero.daily.claimed.indexOf(q.id)<0){hero.daily.claimed.push(q.id);hero.coins+=q.coins;msgs.push(t(q.zh,q.en)+' +'+q.coins+' '+COIN)}
 });
 if(msgs.length){flashMsg=t('任務完成：','Quest: ')+msgs.join(' · ');heroSave()}
}
function heroOnPuzzleSolved(first){
 if(!heroOn)return;
 heroDailyReset();
 if(first){
  hero.daily.solved++;
  if(!hero.daily.firstSolve){hero.daily.firstSolve=true;xp+=10;localStorage.setItem('chess_xp',xp);heroSyncXp();flashMsg=t('每日首解加倍 +10 XP','Daily first solve bonus +10 XP')}
 }else heroAddCoins(1);
 heroSyncXp();heroCheckQuests();heroSave();
}
function heroWinXp(level){
 // anti-farm: same level repeat wins today decay 100/50/25/10%
 heroDailyReset();
 var today=heroToday();
 if(!hero.winsByDay[today])hero.winsByDay[today]={};
 var count=hero.winsByDay[today][level]||0;
 var mult=[1,0.5,0.25,0.1][Math.min(count,3)];
 var base=level*10,gain;
 if(!hero.daily.firstWin){gain=base*2;hero.daily.firstWin=true}
 else gain=Math.max(1,Math.round(base*mult));
 hero.winsByDay[today][level]=count+1;
 hero.wins++;if(level>hero.bestLevel)hero.bestLevel=level;
 heroSave();
 return gain;
}
function heroOnGameEnd(){
 if(!heroOn||gameCounted||mode!='game'||playMode=='two'||!game.game_over())return;
 gameCounted=true;heroDailyReset();
 hero.games++;hero.daily.games++;
 heroAddCoins(5);
 heroCheckQuests();heroSave();
}
function heroStageHtml(equipped){
 var h='';
 var aura=heroAuraRoute(equipped);
 if(aura)h+='<div class="heroAura '+aura+'"></div><div class="heroStars '+aura+'">✦ ✧ ✦</div>';
 function img(src,an){return '<img class="heroLayer" src="'+src+'" style="width:'+an.w+'%;left:'+an.cx+'%;top:'+an.y+'%;z-index:'+an.z+';transform:translate(-50%,'+(an.anchor=='bottom'?'-100%':'0')+')'+(an.rot?' rotate('+an.rot+'deg)':'')+'">'}
 var bodyKey=(equipped.body&&HERO_BODIES[equipped.body]!=undefined)?equipped.body:'none';
 var headKey=equipped.head||'none';
 h+=img('./hero/'+HERO_BODY_IMG(bodyKey,headKey)+'.webp',{w:HERO_BODIES[bodyKey],cx:50,y:99,z:2,anchor:'bottom'});
 if(equipped.right)h+=img('./hero/'+equipped.right+'.webp',HERO_ITEM_ANCHORS[equipped.right]);
 if(equipped.right)h+=img('./hero/hand_'+bodyKey+'.webp',{w:9,cx:18.5,y:62.5,z:5});
 if(equipped.left)h+=img('./hero/'+equipped.left+'.webp',HERO_ITEM_ANCHORS[equipped.left]);
 if(equipped.pet)h+=img('./hero/'+equipped.pet+'.webp',HERO_ITEM_ANCHORS[equipped.pet]);
 return h;
}
function heroRenderStage(){
 var eq={};for(var k in hero.equipped)eq[k]=hero.equipped[k];
 if(heroTryOn){var it=heroItem(heroTryOn);if(it)eq[it.slot]=it.id}
 var st=document.getElementById('heroStage');if(st)st.innerHTML=heroStageHtml(eq);
 var sm=document.getElementById('solvedHero');if(sm)sm.innerHTML=heroStageHtml(hero.equipped);
 var titles=heroTitles();
 var tt=document.getElementById('heroTitle');
 if(tt)tt.textContent=titles.length?'★ '+titles.join(' · '):'';
 var hc=document.getElementById('heroCoins');
 if(hc)hc.innerHTML=COIN+' '+hero.coins+' · XP '+xp;
}
function heroRenderShop(){
 if(!heroOn)return;
 heroRenderStage();
 document.getElementById('heroModalTitle').textContent=t('我的英雄','My Hero');
 document.getElementById('heroClose').textContent=t('關閉','Close');
 var filters=[['all',t('全部','All')],['knight',t('騎士','Knight')],['mage',t('法師','Mage')],['pet',t('寵物','Pets')],
  ['right',t('右手','Right')],['left',t('左手','Left')],['head',t('頭','Head')],['body',t('身體','Body')]];
 var fb=document.getElementById('heroFilters');fb.innerHTML='';
 filters.forEach(function(f){
  var b=document.createElement('button');b.textContent=f[1];if(heroFilter==f[0])b.className='active';
  b.onclick=function(){heroFilter=f[0];heroRenderShop()};fb.appendChild(b);
 });
 var grid=document.getElementById('heroGrid');grid.innerHTML='';
 HERO_ITEMS.forEach(function(it){
  if(heroFilter!='all'&&it.route!=heroFilter&&it.slot!=heroFilter)return;
  var owned=hero.owned.indexOf(it.id)>=0,equipped=hero.equipped[it.slot]==it.id,unlocked=heroUnlocked(it);
  var card=document.createElement('div');card.className='heroCard'+(heroTryOn==it.id?' trying':'')+(equipped?' equipped':'');
  var status=equipped?t('穿戴中','Equipped'):owned?t('已擁有','Owned'):!unlocked?LOCK+' '+heroReqText(it):COIN+' '+it.price;
  card.innerHTML='<img src="./hero/thumb_'+it.id+'.webp"><div class="heroName">'+t(it.zh,it.en)+'</div><div class="heroStatus">'+status+'</div>';
  var btn=document.createElement('button');
  btn.textContent=equipped?t('卸下','Unequip'):owned?t('穿上','Equip'):t('購買','Buy');
  btn.disabled=!owned&&(!unlocked||hero.coins<it.price);
  btn.onclick=function(ev){
   if(ev&&ev.stopPropagation)ev.stopPropagation();
   if(equipped){delete hero.equipped[it.slot]}
   else if(owned){hero.equipped[it.slot]=it.id;heroTryOn=null}
   else{
    if(!heroUnlocked(it)||hero.coins<it.price)return;
    hero.coins-=it.price;hero.owned.push(it.id);hero.equipped[it.slot]=it.id;heroTryOn=null;
    flashMsg=t('買到 ','Bought ')+t(it.zh,it.en)+'！';
   }
   heroSave();heroCheckQuests();heroRenderShop();render();
  };
  card.appendChild(btn);
  card.onclick=function(){heroTryOn=(heroTryOn==it.id)?null:it.id;heroRenderShop()};
  grid.appendChild(card);
 });
 // daily + titles + quests sections (bilingual, high contrast)
 var ql=document.getElementById('heroQuests');
 var stats={solved:solvedCount(),wins:hero.wins,games:hero.games,owned:hero.owned.length,streak:hero.streak.count};
 function bar(c,tt){return '<div class="heroBar"><div style="width:'+Math.round(Math.min(c,tt)/tt*100)+'%"></div></div>'}
 function qcard(label,c,tt,coins,done){
  return '<div class="heroQCard"><div class="heroQHead">'+(done?'✓ ':'')+label+'　'+Math.min(c,tt)+'/'+tt
   +'<span class="heroQCoins">+'+coins+' '+COIN+(done?'　'+t('已完成 ✓','Done ✓'):'')+'</span></div>'+bar(c,tt)+'</div>';
 }
 var html='<div class="heroSection"><h3>'+t('每日任務','Daily Quests')+'</h3>'
  +qcard(t('解 3 題','Solve 3 puzzles'),hero.daily.solved,3,30,hero.daily.claimed.indexOf('d_solve3')>=0)
  +qcard(t('下完 1 局','Finish 1 game'),hero.daily.games,1,20,hero.daily.claimed.indexOf('d_game1')>=0)+'</div>';
 html+='<div class="heroSection"><h3>'+t('稱號','Titles')+'</h3><p class="heroNote">'
  +t('買齊一套裝備就能得到稱號；穿齊一整套，英雄會有光環！','Collect a full set to earn its title; wear the full set for an aura!')+'</p>';
 HERO_SETS.forEach(function(s){
  var n=s.items.filter(function(id){return hero.owned.indexOf(id)>=0}).length;
  html+='<div class="heroQCard"><div class="heroQHead">'+'★'.repeat(s.tier)+' '+t(s.zh,s.en)+'　'+n+'/4'
   +(n==4?'　'+t('已獲得 ✓','Earned ✓'):'')+'</div><div class="heroTitleItems">'
   +s.items.map(function(id){var it=heroItem(id);return (hero.owned.indexOf(id)>=0?'✓ ':'○ ')+t(it.zh,it.en)}).join('　')
   +'</div></div>';
 });
 html+='</div><div class="heroSection"><h3>'+t('任務','Quests')+'</h3><p class="heroNote">'
  +t('完成任務拿金幣，買裝備變強！任務只完成一次，獎勵自動入帳。','Finish quests to earn coins! Each quest pays once, automatically.')
  +'</p><h4>'+t('新手任務','Starter quests')+'</h4>';
 HERO_QUESTS.forEach(function(q){
  var m=q.check.match(/(\w+)>=(\d+)/);
  html+=qcard(t(q.zh,q.en),stats[m[1]],parseInt(m[2]),q.coins,hero.claimed.indexOf(q.id)>=0);
 });
 html+='<h4>'+t('里程碑','Milestones')+'</h4>';
 HERO_MILESTONES.forEach(function(q){
  var m=q.check.match(/(\w+)>=(\d+)/);
  html+=qcard(t(q.zh,q.en),stats[m[1]],parseInt(m[2]),q.coins,hero.claimed.indexOf(q.id)>=0);
 });
 html+='</div>';
 ql.innerHTML=html;
}
if(heroOn){
 heroLoad();
 document.getElementById('heroBtn').onclick=function(){heroTryOn=null;document.getElementById('heroModal').hidden=false;heroRenderShop()};
 document.getElementById('heroClose').onclick=function(){document.getElementById('heroModal').hidden=true;heroTryOn=null;render()};
 document.getElementById('giftCoinsBtn').onclick=function(){
  var n=parseInt(document.getElementById('giftCoins').value)||0;
  if(n>0){heroAddCoins(n);parentEl('parentMsg').textContent=t('已發 ','Gifted ')+n+t(' 金幣',' coins');render()}
 };
 heroCheckQuests();
}

if(heroOn)render();
