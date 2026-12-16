var game=new Chess(),selected=null,lang=localStorage.getItem('chess_lang')||'zh',xp=parseInt(localStorage.getItem('chess_xp')||'0'),mode='game',puzzle=null;
var pieces={w:{k:'♔',q:'♕',r:'♖',b:'♗',n:'♘',p:'♙'},b:{k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'}};var undosLeft=1;
var puzzles=[{fen:'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 1',sol:'h5f7',zh:'一步將殺',en:'Mate in 1'},{fen:'6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1',sol:'e1e8',zh:'底線殺',en:'Back-rank mate'}];
function t(z,e){return lang=='zh'?z:e}
function render(){var b=document.getElementById('board');b.innerHTML='';var pos=game.board();var moves=selected?game.moves({square:selected,verbose:true}):[];
for(var r=0;r<8;r++)for(var f=0;f<8;f++){var sq='abcdefgh'[f]+(8-r);var d=document.createElement('div');d.className='sq '+(((r+f)%2)?'dark':'light');d.dataset.sq=sq;var p=pos[r][f];if(p){var img=document.createElement('img');img.src='./pieces/cburnett/'+p.color+p.type.toUpperCase()+'.svg';img.style.width='92%';img.style.height='92%';img.draggable=false;d.appendChild(img);}
if(selected==sq)d.classList.add('sel');if(moves.some(function(m){return m.to==sq}))d.classList.add('dot');
d.onclick=function(){clickSq(this.dataset.sq)};b.appendChild(d);}
document.getElementById('title').textContent=t('西洋棋戰術道場','Chess Tactics Studio');
document.getElementById('langBtn').textContent=lang=='zh'?'EN':'繁中';
document.getElementById('xp').textContent='XP '+xp+' · '+t('悔棋','Undos')+' '+undosLeft;
document.getElementById('puzzleBtn').textContent=t('謎題','Puzzles');if(!document.getElementById('catalogModal').hidden)renderCatalog();
var s='';if(game.in_checkmate())s=t('將殺！','Checkmate!');else if(game.in_draw())s=t('和棋','Draw');else if(game.in_check())s=t('將軍！','Check!');else s=mode=='puzzle'?(puzzle?t(puzzle.zh,puzzle.en):''):t(game.turn()=='w'?'白方走':'黑方思考','White to move');
document.getElementById('status').textContent=s;}
function clickSq(sq){if(mode=='game'&&game.turn()=='b')return;var p=game.get(sq);
if(selected){var mv=game.move({from:selected,to:sq,promotion:'q'});if(mv){selected=null;var wasPuzzle=(mode=='puzzle');if(mode=='puzzle'){if(mv.from+mv.to==puzzle.solution[pStep]){pStep++;if(pStep>=puzzle.solution.length){xp+=10;localStorage.setItem('chess_xp',xp);alert(t('解完了！+10 XP','Solved! +10 XP'));mode='game';game.reset();}else{var opp=puzzle.solution[pStep];game.move({from:opp.slice(0,2),to:opp.slice(2,4),promotion:'q'});pStep++;if(pStep>=puzzle.solution.length){xp+=10;localStorage.setItem('chess_xp',xp);alert(t('解完了！+10 XP','Solved! +10 XP'));mode='game';game.reset();}else alert(t('對！繼續','Correct! Keep going'));}}else{pWrong++;game.undo();if(pWrong>=2)alert(t('提示：從 ','Hint: from ')+puzzle.solution[pStep].slice(0,2)+t(' 出發',''));else alert(t('再想想','Try again'));}}render();if(mode=='game'&&!wasPuzzle&&!game.game_over())setTimeout(bot,300);return;}}
if(p&&p.color==game.turn())selected=sq;else selected=null;render();}

var sfWorker=null,sfReady=false;
function initSF(){try{sfWorker=new Worker('./vendor/stockfish.js');sfWorker.onmessage=function(e){var m=e.data;if(typeof m=='string'&&m.indexOf('bestmove')==0){var u=m.split(' ')[1];if(u&&u!='(none)'){game.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'});render();}}if(m=='uciok')sfReady=true;};sfWorker.postMessage('uci');}catch(e){sfWorker=null}}
initSF();
function bot(){var lv0=parseInt(document.getElementById('level').value);if(lv0>=3&&sfWorker){var skill=[0,0,0,0,4,8][lv0],depth=[0,0,0,1,3,5][lv0];sfWorker.postMessage('setoption name Skill Level value '+skill);sfWorker.postMessage('position fen '+game.fen());sfWorker.postMessage('go depth '+depth);return;}var ms=game.moves({verbose:true});if(!ms.length)return;var lv=parseInt(document.getElementById('level').value);var caps=ms.filter(function(m){return m.captured});var mv;
if(lv==1)mv=(caps.length&&Math.random()<0.3)?caps[Math.floor(Math.random()*caps.length)]:ms[Math.floor(Math.random()*ms.length)];
else{var val={p:1,n:3,b:3,r:5,q:9,k:0};ms.sort(function(a,b){return (b.captured?val[b.captured]:0)-(a.captured?val[a.captured]:0)});mv=ms[Math.floor(Math.random()*Math.min(lv,ms.length))];}
game.move(mv);render();}
document.getElementById('newBtn').onclick=function(){mode='game';game.reset();selected=null;render()};
document.getElementById('undoBtn').onclick=function(){if(undosLeft<=0){alert(t('悔棋次數用完了','No undos left'));return}undosLeft--;game.undo();game.undo();render()};document.getElementById('level').onchange=function(){undosLeft=parseInt(this.value);render()};
document.getElementById('hintBtn').onclick=function(){var ms=game.moves({verbose:true});if(ms.length){selected=ms[0].from;render();alert(t('提示：','Hint: ')+ms[0].from+' → '+ms[0].to)}};
document.getElementById('langBtn').onclick=function(){lang=lang=='zh'?'en':'zh';localStorage.setItem('chess_lang',lang);render()};
var pIdx=0,pStep=0,pWrong=0,curP=-1,catPage=0;var allP=[],catUnits=[];
if(window.CHESS_CURRICULUM)CHESS_CURRICULUM.forEach(function(u){var items=[];u.lessons.forEach(function(l){l.steps.forEach(function(st){if(st.solution.length){st._idx=allP.length;st._unit=catUnits.length;allP.push(st);items.push(st)}})});catUnits.push({title:u.title,items:items})});
function startPuzzle(i){mode='puzzle';curP=i;puzzle=allP[i];pIdx=i+1;pStep=0;pWrong=0;puzzle.zh=puzzle.title.zh;puzzle.en=puzzle.title.en;puzzle.sol=puzzle.solution[0];game.load(puzzle.fen);selected=null;render()}

function renderCatalog(){var u=catUnits[catPage];if(!u)return;document.getElementById('catalogTitle').textContent=t('謎題目錄','Puzzle List');
document.getElementById('catalogUnit').textContent=t('第'+(catPage+1)+'單元 ','Unit '+(catPage+1)+' ')+t(u.title.zh,u.title.en)+(lang=='zh'?'（'+u.items.length+'題）':' ('+u.items.length+' puzzles)');
var list=document.getElementById('catalogList');list.innerHTML='';
u.items.forEach(function(st){var b=document.createElement('button');b.textContent=(st._idx+1)+'. '+t(st.title.zh,st.title.en);if(st._idx==curP)b.className='cur';b.onclick=function(){document.getElementById('catalogModal').hidden=true;startPuzzle(st._idx)};list.appendChild(b)});
document.getElementById('catalogPage').textContent=(catPage+1)+' / '+catUnits.length;
var prev=document.getElementById('catalogPrev'),next=document.getElementById('catalogNext');
prev.textContent=t('上一頁','Prev');next.textContent=t('下一頁','Next');prev.disabled=catPage<=0;next.disabled=catPage>=catUnits.length-1;
document.getElementById('catalogNextPuzzle').textContent=t('下一題','Next Puzzle');document.getElementById('catalogClose').textContent=t('關閉','Close')}
document.getElementById('puzzleBtn').onclick=function(){if(curP>=0&&allP[curP])catPage=allP[curP]._unit;document.getElementById('catalogModal').hidden=false;renderCatalog()};
document.getElementById('catalogNextPuzzle').onclick=function(){document.getElementById('catalogModal').hidden=true;if(allP.length)startPuzzle(pIdx%allP.length)};
document.getElementById('catalogPrev').onclick=function(){if(catPage>0){catPage--;renderCatalog()}};
document.getElementById('catalogNext').onclick=function(){if(catPage<catUnits.length-1){catPage++;renderCatalog()}};
document.getElementById('catalogClose').onclick=function(){document.getElementById('catalogModal').hidden=true};
if('serviceWorker' in navigator&&location.protocol=='https:')navigator.serviceWorker.register('./sw.js');
render();

var parentStage='pin';
function parentEl(id){return document.getElementById(id)}
function closeParent(){parentEl('parentModal').hidden=true;parentStage='pin';parentEl('parentPin').value='';parentEl('importText').value='';parentEl('importText').hidden=true;parentEl('parentActions').hidden=true;parentEl('parentPin').hidden=false;parentEl('parentOk').hidden=false}
document.getElementById('parentBtn').onclick=function(){parentStage='pin';parentEl('parentTitle').textContent=t('家長區','Parent Area');parentEl('parentMsg').textContent=t('輸入家長 PIN','Enter parent PIN');parentEl('exportBtn').textContent=t('匯出進度','Export');parentEl('importBtn').textContent=t('匯入進度','Import');parentEl('resetBtn').textContent=t('重置進度','Reset');parentEl('parentOk').textContent=t('確定','OK');parentEl('parentClose').textContent=t('關閉','Close');parentEl('parentModal').hidden=false;parentEl('parentPin').focus()};
parentEl('parentClose').onclick=closeParent;
parentEl('parentOk').onclick=function(){if(parentStage=='pin'){if(parentEl('parentPin').value!='1228'){parentEl('parentMsg').textContent=t('PIN 錯誤','Wrong PIN');return}parentStage='menu';parentEl('parentPin').hidden=true;parentEl('parentActions').hidden=false;parentEl('parentOk').hidden=true;parentEl('parentMsg').textContent=t('選擇操作','Choose an action');}else if(parentStage=='import'){try{var o=JSON.parse(parentEl('importText').value);xp=parseInt(o.xp)||0;lang=o.lang=='en'?'en':'zh';localStorage.setItem('chess_xp',xp);localStorage.setItem('chess_lang',lang);render();parentEl('parentMsg').textContent=t('匯入完成','Imported');parentStage='menu';parentEl('importText').hidden=true;parentEl('parentActions').hidden=false;parentEl('parentOk').hidden=true;}catch(e){parentEl('parentMsg').textContent=t('格式錯誤','Invalid format')}}else if(parentStage=='reset'){xp=0;localStorage.setItem('chess_xp',0);render();parentEl('parentMsg').textContent=t('已重置','Reset complete');parentStage='menu';parentEl('parentActions').hidden=false;parentEl('parentOk').hidden=true;}};
parentEl('exportBtn').onclick=function(){var data=JSON.stringify({xp:xp,lang:lang});parentEl('importText').value=data;parentEl('importText').hidden=false;parentEl('parentMsg').textContent=t('備份 JSON 已顯示，也會下載檔案','Backup JSON shown and downloaded');var a=document.createElement('a');a.href='data:application/json;charset=utf-8,'+encodeURIComponent(data);a.download='chess-progress.json';document.body.appendChild(a);a.click();a.remove();};
parentEl('importBtn').onclick=function(){parentStage='import';parentEl('parentActions').hidden=true;parentEl('importText').value='';parentEl('importText').hidden=false;parentEl('parentOk').hidden=false;parentEl('parentMsg').textContent=t('貼上備份 JSON 後按確定','Paste backup JSON, then OK')};
parentEl('resetBtn').onclick=function(){parentStage='reset';parentEl('parentActions').hidden=true;parentEl('parentOk').hidden=false;parentEl('parentMsg').textContent=t('確定重置進度？按確定執行','Reset progress? Press OK to confirm')};
