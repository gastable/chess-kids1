var game=new Chess(),selected=null,lang=localStorage.getItem('chess_lang')||'zh',xp=parseInt(localStorage.getItem('chess_xp')||'0'),mode='game',puzzle=null,playMode='white';
var flashMsg='',hintSq=null,botSeq=0,sfSeq=-1,solvedSet={};try{(JSON.parse(localStorage.getItem('chess_solved')||'[]')).forEach(function(id){solvedSet[id]=1})}catch(e){solvedSet={}}
function saveProgress(){localStorage.setItem('chess_solved',JSON.stringify(Object.keys(solvedSet)));localStorage.setItem('chess_cur',curP)}
function solvedCount(){return allP.filter(function(st){return solvedSet[st.id]}).length}
var gameLevel=1,xpAwarded=false,solvedFirst=false;
var pieces={w:{k:'♔',q:'♕',r:'♖',b:'♗',n:'♘',p:'♙'},b:{k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'}};var undosLeft=1;
var puzzles=[{fen:'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 1',sol:'h5f7',zh:'一步將殺',en:'Mate in 1'},{fen:'6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1',sol:'e1e8',zh:'底線殺',en:'Back-rank mate'}];
function t(z,e){return lang=='zh'?z:e}
function serialOf(st){return (st._cat=='defense'?'D':'A')+('00'+st._serial).slice(-3)}
function puzzleLabel(st){var ttl=t(st.title.zh,st.title.en);var generic=/^第\d+題$/.test(ttl)||/^Puzzle \d+$/.test(ttl);return generic?serialOf(st):serialOf(st)+' '+ttl}
function nextPuzzleIdx(cat,cur){var idxs=[];catLists[cat].forEach(function(u){u.items.forEach(function(st){idxs.push(st._idx)})});if(!idxs.length)return -1;for(var i=0;i<idxs.length;i++){if(idxs[i]>cur)return idxs[i]}return idxs[0]}
function levelLocked(){return mode=='game'&&playMode!='two'&&game.history().length>0&&!game.game_over()}
function maybeAwardXp(){if(mode!='game'||playMode=='two'||xpAwarded||!game.in_checkmate())return;var winner=game.turn()=='w'?'b':'w';var pc=playMode=='black'?'b':'w';if(winner!=pc)return;xpAwarded=true;xp+=gameLevel*10;localStorage.setItem('chess_xp',xp)}
function humanTurn(){return mode=='puzzle'||playMode=='two'||(playMode=='white'&&game.turn()=='w')||(playMode=='black'&&game.turn()=='b')}
function botTurn(){return mode=='game'&&((playMode=='white'&&game.turn()=='b')||(playMode=='black'&&game.turn()=='w'))}
function modeLabel(){return playMode=='two'?t('雙人對戰','2 Players'):playMode=='black'?t('單人執黑','Play Black'):t('單人執白','Play White')}
function startGame(pm){botSeq++;playMode=pm;mode='game';game.reset();selected=null;flashMsg='';hintSq=null;xpAwarded=false;gameLevel=parseInt(document.getElementById('level').value)||1;undosLeft=gameLevel;document.getElementById('solvedModal').hidden=true;render();if(botTurn()&&!game.game_over())setTimeout(bot,300)}
function render(){var b=document.getElementById('board');b.innerHTML='';var pos=game.board();var moves=selected?game.moves({square:selected,verbose:true}):[];
var flipped=(mode=='game'&&playMode=='black');
for(var r=0;r<8;r++)for(var f=0;f<8;f++){var file=flipped?7-f:f,rank=flipped?r+1:8-r;var sq='abcdefgh'[file]+rank;var d=document.createElement('div');d.className='sq '+(((file+rank)%2==0)?'light':'dark');d.dataset.sq=sq;var p=pos[8-rank][file];if(p){var img=document.createElement('img');img.src='./pieces/cburnett/'+p.color+p.type.toUpperCase()+'.svg';img.style.width='92%';img.style.height='92%';img.draggable=false;if(mode=='game'&&playMode=='two'&&game.turn()=='b')img.className='rot180';d.appendChild(img);}
if(f==0){var cr=document.createElement('span');cr.className='coord rank';cr.textContent=rank;d.appendChild(cr)}if(r==7){var cf=document.createElement('span');cf.className='coord file';cf.textContent='abcdefgh'[file];d.appendChild(cf)}
if(selected==sq)d.classList.add('sel');if(hintSq==sq)d.classList.add('hintSq');var mvTo=null;for(var mi=0;mi<moves.length;mi++){if(moves[mi].to==sq){mvTo=moves[mi];break}}if(mvTo)d.classList.add(mvTo.captured||mvTo.flags.indexOf('e')>=0?'cap':'dot');
d.onclick=function(){clickSq(this.dataset.sq)};b.appendChild(d);}
document.getElementById('title').textContent=t('西洋棋戰術道場','Chess Tactics Studio');
document.getElementById('langBtn').textContent=lang=='zh'?'EN':'繁中';
document.getElementById('xp').textContent='XP '+xp+' · '+t('悔棋','Undos')+' '+((mode=='game'&&playMode=='two')?t('不限','∞'):undosLeft);
document.getElementById('attackBtn').textContent=t('進攻謎題','Attack Puzzles');document.getElementById('defenseBtn').textContent=t('防守謎題','Defense Puzzles');
document.getElementById('newBtn').textContent=t('新對局','New Game');document.getElementById('undoBtn').textContent=t('悔棋','Undo');document.getElementById('hintBtn').textContent=t('提示','Hint');document.getElementById('parentBtn').textContent=t('家長區','Parent');
var mb={white:'modeWhiteBtn',black:'modeBlackBtn',two:'modeTwoBtn'};for(var k in mb){var e=document.getElementById(mb[k]);e.textContent=k=='two'?t('雙人對戰','2 Players'):k=='black'?t('單人執黑','Play Black'):t('單人執白','Play White');e.className=(mode=='game'&&playMode==k)?'active':''}
document.getElementById('level').disabled=levelLocked();
if(!document.getElementById('solvedModal').hidden){document.getElementById('solvedTitle').textContent=t('成功解題！','Puzzle Solved!');document.getElementById('solvedMsg').textContent=(puzzle?puzzleLabel(puzzle)+' · ':'')+(solvedFirst?t('+10 XP','+10 XP'):t('已解過，不加 XP','Already solved, no XP'));document.getElementById('solvedNextBtn').textContent=t('下一題','Next Puzzle');document.getElementById('solvedHomeBtn').textContent=t('回首頁','Home')}
if(!document.getElementById('catalogModal').hidden)renderCatalog();
var s='';if(flashMsg)s=flashMsg;else if(mode=='puzzle')s=puzzle?puzzleLabel(puzzle):'';
else if(game.in_checkmate())s=modeLabel()+' · '+t('將殺！'+(game.turn()=='w'?'黑方勝':'白方勝'),'Checkmate! '+(game.turn()=='w'?'Black wins':'White wins'))+(xpAwarded?' +'+(gameLevel*10)+' XP':'');
else if(game.in_draw())s=modeLabel()+' · '+t('和棋','Draw');
else{var turnTxt=botTurn()?t(game.turn()=='w'?'白方思考':'黑方思考',(game.turn()=='w'?'White':'Black')+' thinking'):t(game.turn()=='w'?'白方走':'黑方走',(game.turn()=='w'?'White':'Black')+' to move');s=modeLabel()+' · '+turnTxt+(game.in_check()?t(' · 將軍！',' · Check!'):'')}
document.getElementById('status').textContent=s;}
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
function startPuzzle(i){botSeq++;document.getElementById('solvedModal').hidden=true;mode='puzzle';curP=i;puzzle=allP[i];pIdx=i+1;pStep=0;pWrong=0;flashMsg='';hintSq=null;puzzle.zh=puzzle.title.zh;puzzle.en=puzzle.title.en;puzzle.sol=puzzle.solution[0];game.load(puzzle.fen);selected=null;saveProgress();render()}
function finishPuzzle(){solvedFirst=!solvedSet[puzzle.id];if(solvedFirst){solvedSet[puzzle.id]=1;xp+=10;localStorage.setItem('chess_xp',xp)}pIdx=curP+1;saveProgress();flashMsg='';selected=null;hintSq=null;document.getElementById('solvedModal').hidden=false;render()}
document.getElementById('solvedNextBtn').onclick=function(){var cat=puzzle?puzzle._cat:'attack';var nxt=nextPuzzleIdx(cat,curP);if(nxt>=0)startPuzzle(nxt)};
document.getElementById('solvedHomeBtn').onclick=function(){document.getElementById('solvedModal').hidden=true;mode='game';game.reset();selected=null;hintSq=null;flashMsg='';xpAwarded=false;gameLevel=parseInt(document.getElementById('level').value)||1;undosLeft=gameLevel;render();if(botTurn()&&!game.game_over())setTimeout(bot,300)};
(function(){var sc=parseInt(localStorage.getItem('chess_cur'));if(!isNaN(sc)&&sc>=0&&sc<allP.length){curP=sc;pIdx=sc+1}})();

function renderCatalog(){var unitsList=catLists[catCat];var u=unitsList[catPage];if(!u)return;document.getElementById('catalogTitle').textContent=catCat=='defense'?t('防守謎題目錄','Defense Puzzles'):t('進攻謎題目錄','Attack Puzzles');
document.getElementById('catalogUnit').textContent=t(u.title.zh,u.title.en)+(lang=='zh'?'（'+u.items.length+'題）':' ('+u.items.length+' puzzles)');
var list=document.getElementById('catalogList');list.innerHTML='';
u.items.forEach(function(st){var b=document.createElement('button');b.textContent=(solvedSet[st.id]?'✓ ':'')+puzzleLabel(st);if(st._idx==curP)b.className='cur';b.onclick=function(){document.getElementById('catalogModal').hidden=true;startPuzzle(st._idx)};list.appendChild(b)});
document.getElementById('catalogPage').textContent=(catPage+1)+' / '+unitsList.length;
var prev=document.getElementById('catalogPrev'),next=document.getElementById('catalogNext');
prev.textContent=t('上一頁','Prev');next.textContent=t('下一頁','Next');prev.disabled=catPage<=0;next.disabled=catPage>=unitsList.length-1;
document.getElementById('catalogNextPuzzle').textContent=t('下一題','Next Puzzle');document.getElementById('catalogClose').textContent=t('關閉','Close')}
function openCatalog(cat){catCat=cat;catPage=0;if(curP>=0&&allP[curP]){var cu=catUnits[allP[curP]._unit];if(cu&&cu.cat==cat)catPage=cu.catPage}document.getElementById('catalogModal').hidden=false;renderCatalog()}
document.getElementById('attackBtn').onclick=function(){openCatalog('attack')};
document.getElementById('defenseBtn').onclick=function(){openCatalog('defense')};
document.getElementById('catalogNextPuzzle').onclick=function(){document.getElementById('catalogModal').hidden=true;var nxt=nextPuzzleIdx(catCat,curP);if(nxt>=0)startPuzzle(nxt)};
document.getElementById('catalogPrev').onclick=function(){if(catPage>0){catPage--;renderCatalog()}};
document.getElementById('catalogNext').onclick=function(){if(catPage<catLists[catCat].length-1){catPage++;renderCatalog()}};
document.getElementById('catalogClose').onclick=function(){document.getElementById('catalogModal').hidden=true};
if('serviceWorker' in navigator&&location.protocol=='https:')navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
render();

var parentStage='pin';
function parentEl(id){return document.getElementById(id)}
function closeParent(){parentEl('parentModal').hidden=true;parentStage='pin';parentEl('parentPin').value='';parentEl('importText').value='';parentEl('importText').hidden=true;parentEl('parentActions').hidden=true;parentEl('parentSettings').hidden=true;parentEl('parentPin').hidden=false;parentEl('parentOk').hidden=false}
document.getElementById('parentBtn').onclick=function(){parentStage='pin';parentEl('parentTitle').textContent=t('家長區','Parent Area');parentEl('parentMsg').textContent=t('輸入家長 PIN','Enter parent PIN');parentEl('exportBtn').textContent=t('匯出進度','Export');parentEl('importBtn').textContent=t('匯入進度','Import');parentEl('resetBtn').textContent=t('重置進度','Reset');parentEl('parentOk').textContent=t('確定','OK');parentEl('parentClose').textContent=t('關閉','Close');parentEl('parentXpLabel').textContent=t('設定 XP','Set XP');parentEl('parentSolvedLabel').textContent=t('設定已解題數（全球題數）','Set solved count (global)');parentEl('applyProgressBtn').textContent=t('套用','Apply');parentEl('parentXp').value=xp;parentEl('parentSolved').value=solvedCount();parentEl('parentModal').hidden=false;parentEl('parentPin').focus()};
parentEl('parentClose').onclick=closeParent;
parentEl('parentOk').onclick=function(){if(parentStage=='pin'){if(parentEl('parentPin').value!='1228'){parentEl('parentMsg').textContent=t('PIN 錯誤','Wrong PIN');return}parentStage='menu';parentEl('parentPin').hidden=true;parentEl('parentActions').hidden=false;parentEl('parentSettings').hidden=false;parentEl('parentXp').value=xp;parentEl('parentSolved').value=solvedCount();parentEl('parentOk').hidden=true;parentEl('parentMsg').textContent=t('選擇操作','Choose an action');}else if(parentStage=='import'){try{var o=JSON.parse(parentEl('importText').value);xp=Math.max(0,parseInt(o.xp)||0);lang=o.lang=='en'?'en':'zh';solvedSet={};if(Array.isArray(o.solved))o.solved.forEach(function(id){if(allP.some(function(st){return st.id==id}))solvedSet[id]=1});var ic=parseInt(o.cur);curP=(!isNaN(ic)&&ic>=0&&ic<allP.length)?ic:-1;pIdx=curP+1;localStorage.setItem('chess_xp',xp);localStorage.setItem('chess_lang',lang);saveProgress();parentEl('parentXp').value=xp;parentEl('parentSolved').value=solvedCount();render();parentEl('parentMsg').textContent=t('匯入完成','Imported');parentStage='menu';parentEl('importText').hidden=true;parentEl('parentActions').hidden=false;parentEl('parentSettings').hidden=false;parentEl('parentOk').hidden=true;}catch(e){parentEl('parentMsg').textContent=t('格式錯誤','Invalid format')}}else if(parentStage=='reset'){xp=0;solvedSet={};curP=-1;pIdx=0;localStorage.setItem('chess_xp',0);saveProgress();parentEl('parentXp').value=0;parentEl('parentSolved').value=0;render();parentEl('parentMsg').textContent=t('已重置','Reset complete');parentStage='menu';parentEl('parentActions').hidden=false;parentEl('parentSettings').hidden=false;parentEl('parentOk').hidden=true;}};
parentEl('exportBtn').onclick=function(){var data=JSON.stringify({xp:xp,lang:lang,solved:Object.keys(solvedSet),cur:curP});parentEl('importText').value=data;parentEl('importText').hidden=false;parentEl('parentMsg').textContent=t('備份 JSON 已顯示，也會下載檔案','Backup JSON shown and downloaded');var a=document.createElement('a');a.href='data:application/json;charset=utf-8,'+encodeURIComponent(data);a.download='chess-progress.json';document.body.appendChild(a);a.click();a.remove();};
parentEl('importBtn').onclick=function(){parentStage='import';parentEl('parentActions').hidden=true;parentEl('parentSettings').hidden=true;parentEl('importText').value='';parentEl('importText').hidden=false;parentEl('parentOk').hidden=false;parentEl('parentMsg').textContent=t('貼上備份 JSON 後按確定','Paste backup JSON, then OK')};
parentEl('resetBtn').onclick=function(){parentStage='reset';parentEl('parentActions').hidden=true;parentEl('parentSettings').hidden=true;parentEl('parentOk').hidden=false;parentEl('parentMsg').textContent=t('確定重置進度？按確定執行','Reset progress? Press OK to confirm')};
parentEl('applyProgressBtn').onclick=function(){xp=Math.max(0,parseInt(parentEl('parentXp').value)||0);var n=parseInt(parentEl('parentSolved').value)||0;n=Math.max(0,Math.min(allP.length,n));solvedSet={};for(var i=0;i<n;i++)solvedSet[allP[i].id]=1;curP=n>0?n-1:-1;pIdx=n;localStorage.setItem('chess_xp',xp);saveProgress();parentEl('parentXp').value=xp;parentEl('parentSolved').value=n;parentEl('parentMsg').textContent=t('已套用：XP '+xp+'，已解 '+n+' 題','Applied: XP '+xp+', solved '+n);render()};
