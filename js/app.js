var APP_VERSION='v1.0.75'; // 版號常數：每版與 sw CACHE、資產 query 同步 bump
var game=new Chess(),selected=null,lang=localStorage.getItem('chess_lang')||'zh',xp=parseInt(localStorage.getItem('chess_xp')||'0'),mode='game',puzzle=null,playMode='white';
var flashMsg='',hintSq=null,botSeq=0,sfSeq=-1,solvedSet={};try{(JSON.parse(localStorage.getItem('chess_solved')||'[]')).forEach(function(id){solvedSet[id]=1})}catch(e){solvedSet={}}
function saveProgress(){localStorage.setItem('chess_solved',JSON.stringify(Object.keys(solvedSet)));localStorage.setItem('chess_cur',curP)}
function solvedCount(){return allP.filter(function(st){return solvedSet[st.id]}).length}
var gameLevel=1,xpAwarded=false,solvedFirst=false;
var hintUsed=0,hintLimit=5,lastPuzzleReward=10;
// 謎題提示限次依對戰等級：Lv1-3→5、4-6→3、7-10→2（開題時依等級選擇器決定）
function hintLimitForLevel(lv){lv=parseInt(lv)||1;return lv<=3?5:(lv<=6?3:2)}
function hintLeft(){return Math.max(0,hintLimit-hintUsed)}var heroOn=false,hero=null,lastWinXp=0,gameCounted=false;
var pieces={w:{k:'♔',q:'♕',r:'♖',b:'♗',n:'♘',p:'♙'},b:{k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'}};var undosLeft=1;
var puzzles=[{fen:'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 1',sol:'h5f7',zh:'一步將殺',en:'Mate in 1'},{fen:'6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1',sol:'e1e8',zh:'底線殺',en:'Back-rank mate'}];
function t(z,e){return lang=='zh'?z:e}
var COIN='<span class="coin" role="img" aria-label="coin"></span>';var LOCK='<svg class="lockIco" viewBox="0 0 24 24" aria-label="locked"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="#5B3A1A" stroke-width="2.6"/><rect x="4.5" y="10" width="15" height="10.5" rx="2" fill="#7C4A21" stroke="#3A2410" stroke-width="1.6"/><circle cx="12" cy="15.2" r="2.1" fill="#FBF3E4"/></svg>';
function serialOf(st){return (st._cat=='defense'?'D':'A')+('00'+st._serial).slice(-3)}
function puzzleLabel(st){var ttl=t(st.title.zh,st.title.en);var generic=/^第\d+題$/.test(ttl)||/^Puzzle \d+$/.test(ttl);return generic?serialOf(st):serialOf(st)+' '+ttl}
function nextPuzzleIdx(cat,cur){var idxs=[];catLists[cat].forEach(function(u){u.items.forEach(function(st){idxs.push(st._idx)})});if(!idxs.length)return -1;for(var i=0;i<idxs.length;i++){if(idxs[i]>cur)return idxs[i]}return idxs[0]}
function levelLocked(){return mode=='game'&&playMode!='two'&&game.history().length>0&&!game.game_over()}
function maybeAwardXp(){if(mode!='game'||playMode=='two'||xpAwarded||!game.in_checkmate())return;var winner=game.turn()=='w'?'b':'w';var pc=playMode=='black'?'b':'w';if(winner!=pc)return;xpAwarded=true;lastWinXp=heroOn?heroWinXp(gameLevel):gameLevel*10;xp+=lastWinXp;localStorage.setItem('chess_xp',xp);if(heroOn){heroSyncXp();rewardPush(lastWinXp,'贏了 Lv.'+gameLevel+'！'+(heroWinNote?heroWinNote.zh:''),'Beat Lv.'+gameLevel+'!'+(heroWinNote?heroWinNote.en:''));heroCheckQuests();heroSave()}}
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
document.getElementById('title').textContent=t('西洋棋戰術道場','Chess Tactics Studio');document.getElementById('verTag').textContent=APP_VERSION;
document.getElementById('langBtn').textContent=lang=='zh'?'EN':'繁中';
document.getElementById('xp').innerHTML='XP '+xp+(heroOn?' · '+COIN+' '+hero.coins+' '+t('金幣','coins'):'')+' · '+t('悔棋','Undos')+' '+((mode=='game'&&playMode=='two')?t('不限','∞'):undosLeft);
document.getElementById('attackBtn').textContent=t('進攻謎題','Attack Puzzles');document.getElementById('defenseBtn').textContent=t('防守謎題','Defense Puzzles');
document.getElementById('newBtn').textContent=t('新對局','New Game');document.getElementById('undoBtn').textContent=t('悔棋','Undo');var _hb=document.getElementById('hintBtn');if(mode=='puzzle'){_hb.textContent=t('提示（剩 '+hintLeft()+'）','Hint ('+hintLeft()+' left)');_hb.disabled=hintLeft()<=0}else{_hb.textContent=t('提示','Hint');_hb.disabled=false}document.getElementById('parentBtn').textContent=t('家長區','Parent');if(heroOn){document.getElementById('heroBtn').innerHTML=t('英雄','Hero')+' '+COIN+hero.coins+' '+t('金幣','coins');heroRenderStage()}
var mb={white:'modeWhiteBtn',black:'modeBlackBtn',two:'modeTwoBtn'};for(var k in mb){var e=document.getElementById(mb[k]);e.textContent=k=='two'?t('雙人對戰','2 Players'):k=='black'?t('單人執黑','Play Black'):t('單人執白','Play White');e.className=(mode=='game'&&playMode==k)?'active':''}
document.getElementById('level').disabled=levelLocked();
if(!document.getElementById('solvedModal').hidden){document.getElementById('solvedTitle').textContent=t('成功解題！','Puzzle Solved!');document.getElementById('solvedCoins').textContent=lastPuzzleCoins>0?('+'+lastPuzzleCoins+' '+t('金幣','coins')):'';var _xpLine=solvedFirst?('+'+lastPuzzleReward+' XP'):t('已解過','Already solved');var _det=lastPuzzleDetail.map(function(i2){return t(i2.zh,i2.en)+' +'+i2.n}).join('<br>');document.getElementById('solvedMsg').innerHTML=(puzzle?puzzleLabel(puzzle)+' · ':'')+_xpLine+(_det?'<br>'+_det:'')+(lastPuzzleCoins<=0&&hintUsed>0?'<br>'+t('用提示，無金幣','Hint used, no coins'):'');document.getElementById('solvedTotal').textContent=rewardTotalText();document.getElementById('solvedNextBtn').textContent=t('下一題','Next Puzzle');document.getElementById('solvedHomeBtn').textContent=t('回首頁','Home')}
if(!document.getElementById('catalogModal').hidden)renderCatalog();
if(heroOn)heroOnGameEnd();var s='';if(flashMsg)s=flashMsg;else if(mode=='puzzle')s=puzzle?puzzleLabel(puzzle):'';
else if(game.in_checkmate())s=modeLabel()+' · '+t('將殺！'+(game.turn()=='w'?'黑方勝':'白方勝'),'Checkmate! '+(game.turn()=='w'?'Black wins':'White wins'))+(xpAwarded?' +'+lastWinXp+' XP'+(heroOn?' +'+lastWinXp+' '+COIN:''):'');
else if(game.in_draw())s=modeLabel()+' · '+t('和棋','Draw');
else{var turnTxt=botTurn()?t(game.turn()=='w'?'白方思考':'黑方思考',(game.turn()=='w'?'White':'Black')+' thinking'):t(game.turn()=='w'?'白方走':'黑方走',(game.turn()=='w'?'White':'Black')+' to move');s=modeLabel()+' · '+turnTxt+(game.in_check()?t(' · 將軍！',' · Check!'):'')}
document.getElementById('status').innerHTML=s;}
var promoPending=null;
function isPromoMove(from,to){var p=game.get(from);if(!p||p.type!='p')return false;
 if(!((p.color=='w'&&to[1]=='8')||(p.color=='b'&&to[1]=='1')))return false;
 var ms=game.moves({square:from,verbose:true});
 for(var i=0;i<ms.length;i++)if(ms[i].to==to&&ms[i].promotion)return true;
 return false}
function renderPromo(){var c=promoPending?promoPending.color:'w';
 document.getElementById('promoTitle').textContent=t('升變成哪一個？','Promote to which piece?');
 var items=[['Q','皇后','Queen'],['R','城堡','Rook'],['B','主教','Bishop'],['N','騎士','Knight']];
 items.forEach(function(it){document.getElementById('promo'+it[0]+'Img').src='./pieces/cburnett/'+c+it[0]+'.svg';
  document.getElementById('promo'+it[0]+'Label').textContent=t(it[1],it[2])});
 document.getElementById('promoCancel').textContent=t('取消','Cancel')}
function showPromo(from,to){promoPending={from:from,to:to,color:game.get(from).color};renderPromo();document.getElementById('promoModal').hidden=false}
function hidePromo(){document.getElementById('promoModal').hidden=true}
// 取消（按取消或點彈窗外面）：不完成移動，小兵保持選取狀態，可改走別步
function cancelPromo(){promoPending=null;hidePromo();render()}
function choosePromo(pr){if(!promoPending)return;var pp=promoPending;promoPending=null;hidePromo();doMove(pp.from,pp.to,pr)}
['Q','R','B','N'].forEach(function(k){document.getElementById('promo'+k).onclick=function(){choosePromo(k.toLowerCase())}});
document.getElementById('promoCancel').onclick=cancelPromo;
document.getElementById('promoModal').onclick=function(e){if(e&&e.target===this)cancelPromo()};
function doMove(from,to,promo){var mv=game.move({from:from,to:to,promotion:promo||'q'});if(!mv)return false;selected=null;var wasPuzzle=(mode=='puzzle');if(!wasPuzzle){flashMsg='';hintSq=null}if(mode=='puzzle'){if(mv.from+mv.to==puzzle.solution[pStep]){pStep++;pWrong=0;hintSq=null;if(pStep>=puzzle.solution.length){finishPuzzle();}else{var opp=puzzle.solution[pStep];game.move({from:opp.slice(0,2),to:opp.slice(2,4),promotion:'q'});pStep++;if(pStep>=puzzle.solution.length){finishPuzzle();}else flashMsg=t('對！繼續','Correct! Keep going');}}else{pWrong++;game.undo();flashMsg=t('再想想','Try again');}}if(!wasPuzzle)maybeAwardXp();render();if(!wasPuzzle&&botTurn()&&!game.game_over())setTimeout(bot,300);return true}
function clickSq(sq){if(promoPending)return;if(mode=='game'&&(!humanTurn()||game.game_over()))return;var p=game.get(sq);
if(selected){if(mode=='game'&&isPromoMove(selected,sq)){showPromo(selected,sq);return}
 if(doMove(selected,sq,'q'))return;}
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
document.getElementById('hintBtn').onclick=function(){if(mode=='puzzle'&&puzzle&&pStep<puzzle.solution.length){if(hintLeft()<=0){flashMsg=t('提示用完了','No hints left');render();return}hintUsed++;hintSq=puzzle.solution[pStep].slice(0,2);flashMsg=t('提示：框起來的棋子先走（獎勵減半，剩 '+hintLeft()+' 次）','Hint: move the outlined piece (reward halved, '+hintLeft()+' left)');render();return}if(mode=='game'&&humanTurn()&&!game.game_over()){var ms=game.moves({verbose:true});if(ms.length){selected=ms[0].from;hintSq=ms[0].from;flashMsg=t('提示：','Hint: ')+ms[0].from+' → '+ms[0].to;render()}}};
document.getElementById('langBtn').onclick=function(){lang=lang=='zh'?'en':'zh';localStorage.setItem('chess_lang',lang);render()};
var pIdx=0,pStep=0,pWrong=0,curP=-1,catPage=0,catCat='attack';var allP=[],catUnits=[],catLists={attack:[],defense:[]};
if(window.CHESS_CURRICULUM)CHESS_CURRICULUM.forEach(function(u){var items=[];var cat=/^防守/.test(u.title.zh)?'defense':'attack';u.lessons.forEach(function(l){l.steps.forEach(function(st){if(st.solution.length){st._idx=allP.length;st._unit=catUnits.length;st._cat=cat;st._serial=catLists[cat].reduce(function(n,uu){return n+uu.items.length},0)+items.length+1;allP.push(st);items.push(st)}})});var unit={title:u.title,items:items,cat:cat,catPage:catLists[cat].length};catUnits.push(unit);catLists[cat].push(unit)});
function startPuzzle(i){botSeq++;if(allP[i]){var _u=catUnits[allP[i]._unit];if(_u){catCat=_u.cat;catPage=_u.catPage;saveCatPage()}}document.getElementById('solvedModal').hidden=true;mode='puzzle';curP=i;puzzle=allP[i];pIdx=i+1;pStep=0;pWrong=0;hintUsed=0;hintLimit=hintLimitForLevel(document.getElementById('level').value);flashMsg='';hintSq=null;puzzle.zh=puzzle.title.zh;puzzle.en=puzzle.title.en;puzzle.sol=puzzle.solution[0];game.load(puzzle.fen);selected=null;saveProgress();render()}
var lastPuzzleCoins=0,lastPuzzleDetail=[];
function finishPuzzle(){var _cb=heroOn?hero.coins:0;solvedFirst=!solvedSet[puzzle.id];lastPuzzleReward=hintUsed>0?5:10;if(solvedFirst){solvedSet[puzzle.id]=1;xp+=lastPuzzleReward;localStorage.setItem('chess_xp',xp)}if(solvedFirst)rewardPush(lastPuzzleReward,hintUsed>0?'解題（用提示，獎勵減半）':'解題',hintUsed>0?'Puzzle (hint used, reward halved)':'Puzzle');if(heroOn)heroOnPuzzleSolved(solvedFirst,hintUsed>0);if(heroOn&&hero.coins>_cb)heroBonusApply();lastPuzzleCoins=(heroOn?hero.coins:0)-_cb;lastPuzzleDetail=rewardQueue;rewardQueue=[];pIdx=curP+1;saveProgress();flashMsg='';selected=null;hintSq=null;document.getElementById('solvedModal').hidden=false;render()}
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
document.getElementById('parentBtn').onclick=function(){parentStage='pin';parentEl('parentTitle').textContent=t('家長區','Parent Area');parentEl('parentMsg').textContent=t('輸入家長 PIN','Enter parent PIN');parentEl('exportBtn').textContent=t('匯出進度','Export');parentEl('importBtn').textContent=t('匯入進度','Import');parentEl('resetBtn').textContent=t('重置進度','Reset');parentEl('parentOk').textContent=t('確定','OK');parentEl('parentClose').textContent=t('關閉','Close');parentEl('parentXpLabel').textContent=t('設定 XP','Set XP');parentEl('parentSolvedLabel').textContent=t('設定已解題數（全球題數）','Set solved count (global)');parentEl('applyProgressBtn').textContent=t('套用','Apply');parentEl('parentXp').value=xp;parentEl('parentSolved').value=solvedCount();parentEl('parentModal').hidden=false;lockFillParent();spellFillParent();parentEl('parentPin').focus()};
parentEl('parentClose').onclick=closeParent;
parentEl('parentOk').onclick=function(){if(parentStage=='pin'){if(!pinCheck(parentEl('parentPin').value)){parentEl('parentMsg').textContent=t('PIN 錯誤','Wrong PIN');return}parentStage='menu';parentEl('parentPin').hidden=true;parentEl('parentActions').hidden=false;parentEl('parentSettings').hidden=false;parentEl('parentXp').value=xp;parentEl('parentSolved').value=solvedCount();parentEl('parentOk').hidden=true;parentEl('parentMsg').textContent=t('選擇操作','Choose an action');}else if(parentStage=='import'){try{var o=JSON.parse(parentEl('importText').value);xp=Math.max(0,parseInt(o.xp)||0);lang=o.lang=='en'?'en':'zh';solvedSet={};if(Array.isArray(o.solved))o.solved.forEach(function(id){if(allP.some(function(st){return st.id==id}))solvedSet[id]=1});var ic=parseInt(o.cur);curP=(!isNaN(ic)&&ic>=0&&ic<allP.length)?ic:-1;pIdx=curP+1;localStorage.setItem('chess_xp',xp);localStorage.setItem('chess_lang',lang);saveProgress();
if(heroOn){if(o.hero&&typeof o.hero.coins=='number'){hero=o.hero;var hd=heroDefault();for(var hk in hd)if(hero[hk]==undefined)hero[hk]=hd[hk];heroMigrate();heroDailyReset();heroSyncXp()}else{hero.coins=xp;hero.convertedXp=xp}heroSave()}if(o.timelock)lockApplyCfg(o.timelock);if(o.spell&&typeof o.spell=='object'){spell=o.spell;if(!spell.words)spell.words={};if(!spell.queue)spell.queue=[];spellSave();spellRenderBtn()}parentEl('parentXp').value=xp;parentEl('parentSolved').value=solvedCount();render();parentEl('parentMsg').textContent=t('匯入完成','Imported');parentStage='menu';parentEl('importText').hidden=true;parentEl('parentActions').hidden=false;parentEl('parentSettings').hidden=false;parentEl('parentOk').hidden=true;}catch(e){parentEl('parentMsg').textContent=t('格式錯誤','Invalid format')}}else if(parentStage=='reset'){xp=0;solvedSet={};curP=-1;pIdx=0;localStorage.setItem('chess_xp',0);saveProgress();if(heroOn){hero=heroDefault();heroDailyReset();heroSave()}spell={enabled:spell.enabled,words:{},day:'',today:0,queue:[],qday:''};spellSave();parentEl('parentXp').value=0;parentEl('parentSolved').value=0;render();parentEl('parentMsg').textContent=t('已重置','Reset complete');parentStage='menu';parentEl('parentActions').hidden=false;parentEl('parentSettings').hidden=false;parentEl('parentOk').hidden=true;}};
parentEl('exportBtn').onclick=function(){var data=JSON.stringify({xp:xp,lang:lang,solved:Object.keys(solvedSet),cur:curP,hero:heroOn?hero:undefined,timelock:{enabled:lockCfg.enabled,start:lockCfg.start,end:lockCfg.end},spell:spell});parentEl('importText').value=data;parentEl('importText').hidden=false;parentEl('parentMsg').textContent=t('備份 JSON 已顯示，也會下載檔案','Backup JSON shown and downloaded');var a=document.createElement('a');a.href='data:application/json;charset=utf-8,'+encodeURIComponent(data);a.download='chess-progress.json';document.body.appendChild(a);a.click();a.remove();};
parentEl('importBtn').onclick=function(){parentStage='import';parentEl('parentActions').hidden=true;parentEl('parentSettings').hidden=true;parentEl('importText').value='';parentEl('importText').hidden=false;parentEl('parentOk').hidden=false;parentEl('parentMsg').textContent=t('貼上備份 JSON 後按確定','Paste backup JSON, then OK')};
parentEl('resetBtn').onclick=function(){parentStage='reset';parentEl('parentActions').hidden=true;parentEl('parentSettings').hidden=true;parentEl('parentOk').hidden=false;parentEl('parentMsg').textContent=t('確定重置進度？按確定執行','Reset progress? Press OK to confirm')};
parentEl('applyProgressBtn').onclick=function(){xp=Math.max(0,parseInt(parentEl('parentXp').value)||0);var n=parseInt(parentEl('parentSolved').value)||0;n=Math.max(0,Math.min(allP.length,n));solvedSet={};for(var i=0;i<n;i++)solvedSet[allP[i].id]=1;curP=n>0?n-1:-1;pIdx=n;localStorage.setItem('chess_xp',xp);saveProgress();if(heroOn){heroSyncXp();heroCheckQuests();rewardQueue=[];heroSave()}parentEl('parentXp').value=xp;parentEl('parentSolved').value=n;parentEl('parentMsg').textContent=t('已套用：XP '+xp+'，已解 '+n+' 題','Applied: XP '+xp+', solved '+n);render()};

// ===== Hero equipment system (purely cosmetic) =====
var heroOn=typeof HERO_ITEMS!='undefined';
var PET_SUPPLIES=[
 {id:'food_bone',kind:'food',price:1,zh:'骨頭',en:'Bone'},
 {id:'food_fish',kind:'food',price:5,fav:'pet_cat',zh:'小魚乾',en:'Dried Fish'},
 {id:'food_milk',kind:'food',price:5,fav:'pet_cat',zh:'牛奶',en:'Milk'},
 {id:'food_catnip',kind:'food',price:5,fav:'pet_cat',zh:'貓薄荷',en:'Catnip'},
 {id:'food_bug',kind:'food',price:5,fav:'pet_owl',zh:'小蟲',en:'Bug'},
 {id:'food_berry',kind:'food',price:5,fav:'pet_owl',zh:'莓果',en:'Berries'},
 {id:'food_fruit',kind:'food',price:5,fav:'pet_dragon',zh:'魔法果實',en:'Magic Fruit'},
 {id:'food_meat',kind:'food',price:5,fav:'pet_dragon',zh:'烤肉',en:'Roast Meat'},
 {id:'food_gem',kind:'food',price:5,fav:'pet_dragon',zh:'寶石糖',en:'Gem Candy'},
 {id:'food_rainbow',kind:'food',price:5,fav:'pet_unicorn',zh:'彩虹糖',en:'Rainbow Candy'},
 {id:'food_starcookie',kind:'food',price:5,fav:'pet_unicorn',zh:'星星餅乾',en:'Star Cookie'},
 {id:'food_carrot',kind:'food',price:5,fav:'pet_unicorn',zh:'胡蘿蔔',en:'Carrot'},
 {id:'food_flamefruit',kind:'food',price:5,fav:'pet_phoenix',zh:'火焰果實',en:'Flame Fruit'},
 {id:'food_sunseed',kind:'food',price:5,fav:'pet_phoenix',zh:'太陽種子',en:'Sun Seed'},
 {id:'food_lavacandy',kind:'food',price:5,fav:'pet_phoenix',zh:'熔岩糖',en:'Lava Candy'},
 {id:'food_cookie',kind:'food',price:2,zh:'餅乾',en:'Cookie'},
 {id:'food_cake',kind:'food',price:3,zh:'蛋糕',en:'Cake'},
 {id:'food_cheese',kind:'food',price:2,zh:'起司',en:'Cheese'},
 {id:'food_apple',kind:'food',price:2,zh:'蘋果',en:'Apple'},
 {id:'toy_yarn',kind:'toy',price:50,zh:'毛線球',en:'Yarn Ball'},
 {id:'toy_frisbee',kind:'toy',price:80,zh:'飛盤',en:'Frisbee'},
 {id:'toy_bell',kind:'toy',price:150,zh:'鈴鐺',en:'Bell'}];
function petFavFood(it){return !!(it&&it.kind=='food'&&it.fav&&hero&&hero.equipped.pet==it.fav)}
var heroHeartsUntil=0,heroFeedImg=null,heroPetHeartsUntil=0,heroPetWiggleUntil=0;
function foodCount(id){return (hero&&hero.foodBag&&hero.foodBag[id])||0}
function bagTotal(){var n=0;if(hero&&hero.foodBag)for(var k in hero.foodBag)n+=hero.foodBag[k]||0;return n}
var PET_MOUTH={pet_cat:{x:42,y:46},pet_owl:{x:50,y:43},pet_dragon:{x:50,y:50},pet_unicorn:{x:57,y:57},pet_phoenix:{x:26,y:35}};
function petSupply(id){for(var i=0;i<PET_SUPPLIES.length;i++)if(PET_SUPPLIES[i].id==id)return PET_SUPPLIES[i];return null}
var hero=null,heroFilter='all',heroTryOn=null,lastWinXp=0,gameCounted=false;
function heroToday(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function heroDefault(){return{coins:0,convertedXp:0,owned:[],equipped:{},capeRefunded:false,swordRefunded:false,bestLevel:0,games:0,wins:0,winsByDay:{},daily:{date:'',solved:0,games:0,partGames:0,firstSolve:false,firstWin:false,petTap:false,claimed:[]},claimed:[],streak:{last:'',count:0},petToys:[],petToysShown:[],foodBag:{}}}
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
 if(!hero.swordRefunded){
  var srefund=0;
  ['sword_wood','sword_gold'].forEach(function(id){
   if(hero.owned.indexOf(id)>=0)srefund+=HERO_SWORD_REFUND[id];
   hero.owned=hero.owned.filter(function(x){return x!=id});
   if(hero.equipped.right==id)delete hero.equipped.right;
  });
  hero.coins+=srefund;hero.swordRefunded=true;
 }
 delete hero.equipped.cape;
 hero.owned=hero.owned.filter(function(id){return !!heroItem(id)});
 hero.petToys=(hero.petToys||[]).filter(function(id){var s=petSupply(id);return s&&s.kind=='toy'});
 hero.petToysShown=(hero.petToysShown||[]).filter(function(id){return hero.petToys.indexOf(id)>=0});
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
  hero.daily={date:today,solved:0,games:0,partGames:0,firstSolve:false,firstWin:false,petTap:false,claimed:[]};
  for(var d in hero.winsByDay)if(d!=today)delete hero.winsByDay[d];
 }
 if(typeof hero.daily.partGames!='number')hero.daily.partGames=0;
}
function heroSyncXp(){if(!heroOn)return;if(xp>hero.convertedXp)hero.coins+=xp-hero.convertedXp;hero.convertedXp=xp}
function heroWornSet(){for(var i=0;i<HERO_SETS.length;i++){var s=HERO_SETS[i];if(s.items.every(function(id){var it=heroItem(id);return hero.equipped[it.slot]==id}))return s}return null}
function heroSetBonus(){var s=heroOn?heroWornSet():null;return s?s.tier:0}
function heroBonusApply(){var s=heroOn?heroWornSet():null;if(!s)return 0;hero.coins+=s.tier;rewardPush(s.tier,'套裝加成（'+s.zh+'）','Set bonus ('+s.en+')');return s.tier}
function heroAddCoins(n,zh,en){if(!heroOn||!n)return;hero.coins+=n;if(zh)rewardPush(n,zh,en);heroSave()}
var rewardQueue=[],rewardOnClose=null;
function rewardPush(n,zh,en){if(n>0)rewardQueue.push({n:n,zh:zh,en:en||zh})}
function rewardTotalText(){return t('目前金幣 ','Coins: ')+(heroOn?hero.coins:0).toLocaleString()}
function rewardFlush(onClose){
 if(!rewardQueue.length){if(onClose)onClose();return}
 var items=rewardQueue;rewardQueue=[];rewardOnClose=onClose||null;
 var total=items.reduce(function(a,i){return a+i.n},0);
 var m=document.getElementById('rewardModal');if(!m){if(rewardOnClose){var f=rewardOnClose;rewardOnClose=null;f()}return}
 document.getElementById('rewardAmt').textContent='+'+total+' '+t('金幣','coins');
 document.getElementById('rewardReason').innerHTML=items.map(function(i){return t(i.zh,i.en)+' +'+i.n}).join('<br>');
 document.getElementById('rewardTotal').textContent=rewardTotalText();
 document.getElementById('rewardHint').textContent=t('點一下繼續','Tap to continue');
 m.hidden=false;
}
function rewardClose(){var m=document.getElementById('rewardModal');if(m)m.hidden=true;var f=rewardOnClose;rewardOnClose=null;if(f)f()}
if(typeof document!=='undefined'&&document.getElementById('rewardModal'))document.getElementById('rewardModal').onclick=rewardClose;
function heroItem(id){for(var i=0;i<HERO_ITEMS.length;i++)if(HERO_ITEMS[i].id==id)return HERO_ITEMS[i];return null}
function heroUnlocked(it){
 if(it.reqXp&&xp<it.reqXp)return false;
 if(it.reqSolved&&solvedCount()<it.reqSolved)return false;
 return true;
}
function heroReqText(it){
 if(it.reqXp)return t('XP '+it.reqXp+' 解鎖（目前 '+xp+'）','Reach '+it.reqXp+' XP to unlock (now '+xp+')');
 if(it.reqSolved)return t('解 '+it.reqSolved+' 題解鎖（目前 '+solvedCount()+'）','Solve '+it.reqSolved+' puzzles to unlock (now '+solvedCount()+')');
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
  if(m&&stats[m[1]]>=parseInt(m[2])){hero.claimed.push(q.id);hero.coins+=q.coins;msgs.push(t(q.zh,q.en)+' +'+q.coins+' '+COIN);rewardPush(q.coins,q.zh,q.en)}
 });
 // daily quests
 var dq=[{id:'d_solve3',coins:30,ok:hero.daily.solved>=3,zh:'今日解 3 題',en:'Solve 3 puzzles today'},
         {id:'d_game1',coins:20,ok:hero.daily.games>=1,zh:'今日下完 1 局',en:'Finish 1 game today'}];
 dq.forEach(function(q){
  if(q.ok&&hero.daily.claimed.indexOf(q.id)<0){hero.daily.claimed.push(q.id);hero.coins+=q.coins;msgs.push(t(q.zh,q.en)+' +'+q.coins+' '+COIN);rewardPush(q.coins,q.zh,q.en)}
 });
 if(msgs.length){flashMsg=t('任務完成：','Quest: ')+msgs.join(' · ');heroSave()}
}
function heroOnPuzzleSolved(first,usedHint){
 if(!heroOn)return;
 heroDailyReset();
 if(first){
  hero.daily.solved++;
  if(!hero.daily.firstSolve){hero.daily.firstSolve=true;var _fb=usedHint?5:10;xp+=_fb;localStorage.setItem('chess_xp',xp);heroSyncXp();flashMsg=t('每日首解加倍 +'+_fb+' XP','Daily first solve bonus +'+_fb+' XP');rewardPush(_fb,'每日首解加倍','Daily first solve bonus')}
 }else if(!usedHint)heroAddCoins(1,'重複解題','Puzzle again');
 heroSyncXp();heroCheckQuests();heroSave();
}
var heroWinNote=null;
function heroLevelDiff(level){return (heroOn?hero.bestLevel:0)-level}
function heroWinXp(level){
 // anti-farm: same level repeat wins today decay 100/50/25/10%
 // 等級差：基準=贏前歷史最高 bestLevel；低1-2級半額，低3級以上只給1（在首勝雙倍/遞減之後套用）
 heroDailyReset();
 var diff=heroLevelDiff(level);heroWinNote=null;
 var today=heroToday();
 if(!hero.winsByDay[today])hero.winsByDay[today]={};
 var count=hero.winsByDay[today][level]||0;
 var mult=[1,0.5,0.25,0.1][Math.min(count,3)];
 var base=level*10,gain;
 if(!hero.daily.firstWin){gain=base*2;hero.daily.firstWin=true}
 else gain=Math.max(1,Math.round(base*mult));
 if(diff>=3){gain=1;heroWinNote={zh:'（等級太低，獎勵只有 1）',en:' (level too easy, only 1 coin)'}}
 else if(diff>=1){gain=Math.max(1,Math.round(gain/2));heroWinNote={zh:'（低於你的最高等級，獎勵減半）',en:' (below your best level, reward halved)'}}
 hero.winsByDay[today][level]=count+1;
 hero.wins++;if(level>hero.bestLevel)hero.bestLevel=level;
 heroSave();
 return gain;
}
// 參與獎防刷（v1.0.75）：玩家自己下滿15步才給（步數=棋譜中玩家顏色的步數，悔棋後以最終棋譜計）；
// 每天前3局+5、之後+1；低於最高等級3級以上不給。未發獎不計次（partGames只在實際發獎時+1），套裝加成只在有參與獎時加。
function heroPlayerMoves(){var pc=playMode=='black'?'b':'w';return game.history({verbose:true}).filter(function(m){return m.color==pc}).length}
function heroOnGameEnd(){
 if(!heroOn||gameCounted||mode!='game'||playMode=='two'||!game.game_over())return;
 gameCounted=true;heroDailyReset();
 hero.games++;hero.daily.games++;
 var _diff=heroLevelDiff(gameLevel),_pm=heroPlayerMoves();
 if(_diff>=3){flashMsg=t('等級太低，這局沒有參與獎，挑戰接近你程度的等級吧！','Level too easy: no finish bonus. Try a level closer to yours!')}
 else if(_pm<15){flashMsg=t('這局你只下了 '+_pm+' 步，下滿 15 步才有參與獎喔！','You played only '+_pm+' moves. Play 15 of your own moves for the finish bonus!')}
 else{hero.daily.partGames++;var _amt=hero.daily.partGames<=3?5:1;
  heroAddCoins(_amt,'完成一局（參與獎，今日第'+hero.daily.partGames+'局）','Finished a game (finish bonus, game '+hero.daily.partGames+' today)');heroBonusApply()}
 heroCheckQuests();heroSave();rewardFlush();
}
function heroStageHtml(equipped){
 var h='';
 var aura=heroAuraRoute(equipped);
 if(aura)h+='<div class="heroAura '+aura+'"></div><div class="heroStars '+aura+'">✦ ✧ ✦</div>';
 function img(src,an){return '<img class="heroLayer" src="'+src+'" style="width:'+an.w+'%;left:'+an.cx+'%;top:'+an.y+'%;z-index:'+an.z+';transform:translate(-50%,'+(an.anchor=='bottom'?'-100%':'0')+')'+(an.rot?' rotate('+an.rot+'deg)':'')+'">'}
 var bodyKey=(equipped.body&&HERO_BODIES[equipped.body]!=undefined)?equipped.body:'none';
 var headKey=equipped.head||'none';
 h+=img('./hero/'+HERO_BODY_IMG(bodyKey,headKey)+'.webp?v=1075',{w:HERO_BODIES[bodyKey],cx:50,y:99,z:2,anchor:'bottom'});
 if(equipped.right)h+=img('./hero/'+equipped.right+'.webp?v=1075',HERO_ITEM_ANCHORS[equipped.right]);
 if(equipped.right)h+=img('./hero/hand_'+bodyKey+'.webp?v=1075',{w:9,cx:18.5,y:62.5,z:5});
 if(equipped.left)h+=img('./hero/'+equipped.left+'.webp?v=1075',HERO_ITEM_ANCHORS[equipped.left]);
 if(equipped.pet){var _pa=HERO_ITEM_ANCHORS[equipped.pet];
  h+='<img class="heroLayer petTap'+(Date.now()<heroPetWiggleUntil?' petWiggle':'')+'" src="./hero/'+equipped.pet+'.webp?v=1075" title="'+t('摸摸寵物','Pet your pet')+'" onclick="petTap()" style="width:'+_pa.w+'%;left:'+_pa.cx+'%;top:'+_pa.y+'%;z-index:'+_pa.z+';transform:translate(-50%,-100%)">';}
 if(equipped.pet&&Date.now()<heroPetHeartsUntil)h+='<div class="petHearts petHeartsStage"><span>♥</span><span>♥</span><span>♥</span></div>';
 (hero.petToysShown||[]).forEach(function(id,i){h+=img('./hero/'+id+'.webp?v=1075',{w:20,cx:13+i*12,y:98.5,z:6,anchor:'bottom'})});
 if(heroFeedImg&&Date.now()<heroHeartsUntil){h+=img('./hero/'+heroFeedImg+'.webp?v=1075',{w:17,cx:82,y:66,z:9});h+='<div class="petHearts"><span>♥</span><span>♥</span><span>♥</span></div>'}
 return h;
}

function petTap(){
 if(!heroOn||!hero||!hero.equipped.pet)return;
 heroDailyReset();
 heroPetHeartsUntil=Date.now()+1600;heroPetWiggleUntil=Date.now()+850;
 var first=!hero.daily.petTap;
 if(first){hero.daily.petTap=true;heroAddCoins(1,'摸摸寵物','Petting your pet')}
 heroSave();heroRenderStage();
 setTimeout(function(){heroRenderStage()},900);
 setTimeout(function(){heroRenderStage()},1700);
 if(first)rewardFlush();
}
function heroRenderStage(){
 var eq={};for(var k in hero.equipped)eq[k]=hero.equipped[k];
 if(heroTryOn){var it=heroItem(heroTryOn);if(it)eq[it.slot]=it.id}
 var st=document.getElementById('heroStage');if(st)st.innerHTML=heroStageHtml(eq);
 var sm=document.getElementById('solvedHero');if(sm)sm.innerHTML=heroStageHtml(hero.equipped);
 var titles=heroTitles();
 var tt=document.getElementById('heroTitle');
 if(tt){var _ws=heroWornSet();tt.textContent=(titles.length?'★ '+titles.join(' · '):'')+(_ws?'　'+t('穿整套加成：每局/每題金幣 +'+_ws.tier,'Set bonus: +'+_ws.tier+' coins per game/puzzle'):'' )}
 var hc=document.getElementById('heroCoins');
 if(hc)hc.innerHTML=COIN+' '+hero.coins+' · XP '+xp;
 var fb2=document.getElementById('feedBtn');
 if(fb2){fb2.textContent=t('餵食（背包 '+bagTotal()+'）','Feed (Bag '+bagTotal()+')');
  fb2.disabled=!hero.equipped.pet;
  fb2.title=hero.equipped.pet?t('選食物餵寵物','Pick food for your pet'):t('先穿上寵物才能餵食','Equip a pet to feed it');}
}
function heroRenderShop(){
 if(!heroOn)return;
 heroRenderStage();
 document.getElementById('heroModalTitle').textContent=t('我的英雄','My Hero');
 document.getElementById('heroClose').textContent=t('關閉','Close');
 var filters=[['all',t('全部','All')],['knight',t('騎士','Knight')],['mage',t('法師','Mage')],['pet',t('寵物','Pets')],
  ['right',t('右手','Right')],['left',t('左手','Left')],['head',t('頭','Head')],['body',t('身體','Body')],['supplies',t('寵物用品','Pet Supplies')]];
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
  card.innerHTML='<img src="./hero/thumb_'+it.id+'.webp?v=1075"><div class="heroName">'+t(it.zh,it.en)+'</div><div class="heroStatus">'+status+'</div>';
  var btn=document.createElement('button');
  btn.textContent=equipped?t('卸下','Unequip'):owned?t('穿上','Equip'):t('購買','Buy');
  btn.disabled=!owned&&(!unlocked||hero.coins<it.price);
  btn.onclick=function(ev){
   if(ev&&ev.stopPropagation)ev.stopPropagation();
   if(equipped){delete hero.equipped[it.slot]}
   else if(owned){hero.equipped[it.slot]=it.id;heroTryOn=null}
   else{
    if(!heroUnlocked(it)||hero.coins<it.price)return;
    buyConfirm(it);return;
   }
   heroSave();heroCheckQuests();heroRenderShop();render();rewardFlush();
  };
  card.appendChild(btn);
  card.onclick=function(){heroTryOn=(heroTryOn==it.id)?null:it.id;heroRenderShop()};
  grid.appendChild(card);
 });
 if(heroFilter=='all'||heroFilter=='supplies')PET_SUPPLIES.forEach(function(it){
  var ownedToy=it.kind=='toy'&&hero.petToys.indexOf(it.id)>=0;
  var shown=ownedToy&&hero.petToysShown.indexOf(it.id)>=0;
  var isFav=petFavFood(it);
  var card=document.createElement('div');card.className='heroCard'+(shown?' equipped':'')+(isFav?' heroFavCard':'');
  var status=it.kind=='food'?COIN+' '+it.price+' · '+t('持有 ×'+foodCount(it.id),'Owned ×'+foodCount(it.id)):ownedToy?(shown?t('顯示中','Shown'):t('已收藏','Put away')):COIN+' '+it.price;
  var favBadge=isFav?'<div class="heroFavBadge">♥ '+t(heroItem(it.fav).zh+'最愛',heroItem(it.fav).en+"'s favorite")+'</div>':'';
  card.innerHTML='<img src="./hero/'+it.id+'.webp?v=1075"><div class="heroName">'+t(it.zh,it.en)+'</div>'+favBadge+'<div class="heroStatus">'+status+'</div>';
  var btn=document.createElement('button');
  btn.textContent=it.kind=='food'?t('買進背包','Buy to Bag'):ownedToy?(shown?t('收藏','Put Away'):t('顯示','Show')):t('購買','Buy');
  btn.disabled=!ownedToy&&hero.coins<it.price;
  btn.onclick=function(ev){
   if(ev&&ev.stopPropagation)ev.stopPropagation();
   if(ownedToy){
    if(shown)hero.petToysShown=hero.petToysShown.filter(function(x){return x!=it.id});
    else hero.petToysShown.push(it.id);
    heroSave();heroRenderShop();render();return;
   }
   if(hero.coins<it.price)return;
   buyConfirm(it);return;
  };
  card.appendChild(btn);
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
  +qcard(t('下完 1 局','Finish 1 game'),hero.daily.games,1,20,hero.daily.claimed.indexOf('d_game1')>=0)
  +'<p class="heroNote">'+t('參與獎：自己下滿 15 步才有，每天前 3 局 +5 金幣，之後每局 +1 金幣；挑戰低於最高等級 3 級以上沒有參與獎。','Finish bonus: play at least 15 of your own moves. First 3 games each day +5 coins, then +1 coin per game. No finish bonus 3+ levels below your best.')+'</p></div>';
 html+='<div class="heroSection"><h3>'+t('稱號','Titles')+'</h3><p class="heroNote">'
  +t('買齊一套裝備就能得到稱號；穿齊一整套，英雄會有光環，每局/每題金幣還有加成！','Collect a full set to earn its title; wear the full set for an aura and a coin bonus once per game/puzzle!')+'</p>';
 HERO_SETS.forEach(function(s){
  var n=s.items.filter(function(id){return hero.owned.indexOf(id)>=0}).length;
  var worn=s.items.every(function(id){var it=heroItem(id);return hero.equipped[it.slot]==id});
  html+='<div class="heroQCard'+(worn?' heroWornSet':'')+'"><div class="heroQHead">'+'★'.repeat(s.tier)+' '+t(s.zh,s.en)+'　'+n+'/4'
   +(worn?'　<span class="heroWornBadge">'+t('穿戴中','Wearing')+'</span>':n==4?'　'+t('已獲得 ✓','Earned ✓'):'')+'</div><div class="heroTitleItems">'
   +s.items.map(function(id){var it=heroItem(id);return (hero.owned.indexOf(id)>=0?'✓ ':'○ ')+t(it.zh,it.en)}).join('　')
   +'</div><div class="heroSetBonus">'+t('穿整套：每局/每題金幣 +'+s.tier+' · 光環特效','Wear the full set: +'+s.tier+' coins per game/puzzle · aura')+'</div></div>';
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

// ===== 時間鎖 + 家長 PIN (v1.0.48) =====
// PIN: 本機儲存雜湊，預設沿用舊 PIN；匯出不含 PIN；重置進度不重置 PIN，忘記無後門。
function pinHash(s){var h=5381;for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return 'h'+h.toString(36)}
function pinStored(){return localStorage.getItem('chess_pin')||pinHash('1228')}
function pinCheck(v){return !!v&&pinHash(String(v))===pinStored()}
function pinChange(oldPin,newPin,newPin2){
 if(!pinCheck(oldPin))return 'old';
 if(!/^\d{4,8}$/.test(newPin||''))return 'format';
 if(newPin!==newPin2)return 'match';
 localStorage.setItem('chess_pin',pinHash(newPin));return 'ok';
}
var lockCfg={enabled:true,start:'07:00',end:'22:00'};
try{var _lc=JSON.parse(localStorage.getItem('chess_timelock')||'null');if(_lc)lockCfg={enabled:_lc.enabled!==false,start:_lc.start||'07:00',end:_lc.end||'22:00'}}catch(e){}
function lockSaveCfg(){localStorage.setItem('chess_timelock',JSON.stringify(lockCfg))}
function lockApplyCfg(c){lockCfg={enabled:c.enabled!==false,start:/^\d{2}:\d{2}$/.test(c.start||'')?c.start:'07:00',end:/^\d{2}:\d{2}$/.test(c.end||'')?c.end:'22:00'};lockSaveCfg();lockCheck()}
function lockMins(hm){var p=String(hm).split(':');return (+p[0])*60+(+p[1])}
function lockInWindow(date){var m=date.getHours()*60+date.getMinutes(),s=lockMins(lockCfg.start),e=lockMins(lockCfg.end);
 if(s===e)return true; return s<e?(m>=s&&m<e):(m>=s||m<e)}
// 精準對時：APK 原生 bridge 提供 elapsedRealtime 與 NTP 網路時間；
// trusted = 網路時間 + (elapsedNow - 網路時間取得時的 elapsed)，改系統時間影響不了。
function lockTrustedNow(){
 try{
  var n=(typeof window!=='undefined'&&window.ChessNative)||null;
  if(n&&n.getNetworkTimeMs&&n.getElapsedRealtimeMs){
   var net=n.getNetworkTimeMs(),netEl=n.getNetworkElapsedMs(),el=n.getElapsedRealtimeMs();
   if(net>0&&el>=netEl)return net+(el-netEl);
  }
 }catch(e){}
 return null;
}
var lockTempUntil=0; // 家長 PIN 臨時解鎖到期（以 eff 推算時間為準，ms）
function lockState(nowMs){
 if(!lockCfg.enabled)return{locked:false,reason:'off'};
 var sys=(typeof nowMs==='number')?nowMs:Date.now();
 var trusted=lockTrustedNow();
 var eff=(trusted!==null)?trusted:sys;
 // 有網路對時且系統時間已改回正常（差<=5分鐘）：自癒——lastseen 重置為 trusted，
 // 清除先前竄改/臨時解鎖寫入的未來時間污染，自動解除 tamper 鎖。
 if(trusted!==null&&Math.abs(sys-trusted)<=5*60*1000){
  try{localStorage.setItem('chess_lastseen',String(trusted))}catch(e){}
 }
 if(eff<lockTempUntil)return{locked:false,reason:'temp',eff:eff,trusted:trusted};
 if(trusted!==null&&Math.abs(sys-trusted)>5*60*1000)return{locked:true,reason:'tamper',eff:eff,trusted:trusted};
 if(trusted===null){
  var last=parseInt(localStorage.getItem('chess_lastseen')||'0');
  if(last&&sys<last-5*60*1000)return{locked:true,reason:'tamper',eff:eff,trusted:null};
 }
 if(!lockInWindow(new Date(eff)))return{locked:true,reason:'window',eff:eff,trusted:trusted};
 return{locked:false,reason:'ok',eff:eff,trusted:trusted};
}
function lockTouch(eff){try{var v=eff||Date.now(),last=parseInt(localStorage.getItem('chess_lastseen')||'0');if(v>last)localStorage.setItem('chess_lastseen',String(v))}catch(e){}}
// 只記錄可信時間：temp 解鎖且無 trusted 時 eff 是未驗證的系統時間（可能被竄改到未來），
// 寫入 lastseen 會在時間改回後永久誤觸 tamper，故跳過。
function lockTouchState(st){if(!st||st.locked)return;
 if(st.reason=='temp'&&st.trusted===null)return;
 lockTouch(st.eff)}
function lockRender(st){
 var m=document.getElementById('lockModal');if(!m)return;
 if(!st.locked){m.hidden=true;lockTouchState(st);return}
 m.hidden=false;
 document.getElementById('lockTitle').textContent=st.reason=='tamper'?t('時間異常','Time Problem'):t('休息時間','Rest Time');
 document.getElementById('lockMsg').textContent=st.reason=='tamper'
  ?t('裝置時間好像被改過，請家長輸入 PIN 解鎖。','The device time seems to have been changed. A parent PIN is needed to unlock.')
  :t('現在不是可玩時間，休息一下吧！','It is not play time right now. Take a break!');
 document.getElementById('lockWindow').textContent=t('可玩時間 ','Play time ')+lockCfg.start+' – '+lockCfg.end;
 document.getElementById('lockOk').textContent=t('家長解鎖（30 分鐘）','Parent unlock (30 min)');
 document.getElementById('lockLang').textContent=lang=='zh'?'EN':'中文';
}
function lockCheck(){var st=lockState();lockRender(st);return st}
function lockFillParent(){
 var set=function(id,zh,en){var e=document.getElementById(id);if(e)e.textContent=t(zh,en)};
 set('lockEnableLabel','時間鎖','Time lock');set('lockStartLabel','可玩開始','Play from');set('lockEndLabel','可玩結束','Play until');
 set('applyLockBtn','套用時間鎖','Apply time lock');
 set('pinOldLabel','舊 PIN','Old PIN');set('pinNewLabel','新 PIN（4-8 碼數字）','New PIN (4-8 digits)');
 set('pinNew2Label','再輸入新 PIN','Repeat new PIN');set('changePinBtn','更改 PIN','Change PIN');
 var en=document.getElementById('lockEnable');if(en)en.checked=lockCfg.enabled;
 var s=document.getElementById('lockStart');if(s)s.value=lockCfg.start;
 var e2=document.getElementById('lockEnd');if(e2)e2.value=lockCfg.end;
 var note=document.getElementById('lockNote');
 if(note)note.textContent=t('時段外開啟會鎖定，家長 PIN 可臨時解鎖 30 分鐘。APK 連網時自動對時，改系統時間會被鎖定；網頁版以裝置時間為準。',
  'Outside play hours the app locks; parent PIN unlocks for 30 minutes. The app syncs time online and locks if the device clock is changed; the web version uses the device clock.');
 var pn=document.getElementById('pinNote');
 if(pn)pn.textContent=t('PIN 只存在這台裝置，不會匯出。忘記 PIN 沒有後門，重置進度也不會重置 PIN，請記好。',
  'The PIN stays on this device and is never exported. There is no back door if forgotten, and resetting progress does not reset the PIN.');
}
(function(){
 var ok=document.getElementById('lockOk');
 if(ok)ok.onclick=function(){
  var v=document.getElementById('lockPin').value;
  if(pinCheck(v)){var st=lockState();lockTempUntil=(st.eff||Date.now())+30*60*1000;
   // PIN 解鎖清除 tamper 污染：有 trusted 以 trusted 為準，無 trusted 直接清掉 lastseen，
   // 時間改回正常後不再重鎖（舊版只增不減，未來時間永久卡住）。
   try{if(st.trusted!==null&&st.trusted!==undefined)localStorage.setItem('chess_lastseen',String(st.trusted));
   else localStorage.removeItem('chess_lastseen')}catch(e){}
   document.getElementById('lockPin').value='';lockCheck()}
  else document.getElementById('lockMsg').textContent=t('PIN 錯誤','Wrong PIN');
 };
 var lg=document.getElementById('lockLang');
 if(lg)lg.onclick=function(){lang=lang=='zh'?'en':'zh';localStorage.setItem('chess_lang',lang);render();lockCheck()};
 var ab=document.getElementById('applyLockBtn');
 if(ab)ab.onclick=function(){
  lockApplyCfg({enabled:document.getElementById('lockEnable').checked,
   start:document.getElementById('lockStart').value,end:document.getElementById('lockEnd').value});
  parentEl('parentMsg').textContent=t('時間鎖已套用：','Time lock applied: ')+(lockCfg.enabled?lockCfg.start+' – '+lockCfg.end:t('關閉','off'));
 };
 var cb=document.getElementById('changePinBtn');
 if(cb)cb.onclick=function(){
  var r=pinChange(document.getElementById('pinOld').value,document.getElementById('pinNew').value,document.getElementById('pinNew2').value);
  parentEl('parentMsg').textContent=r=='ok'?t('PIN 已更改','PIN changed')
   :r=='old'?t('舊 PIN 錯誤','Old PIN is wrong')
   :r=='format'?t('新 PIN 要 4-8 碼數字','New PIN must be 4-8 digits')
   :t('兩次新 PIN 不一樣','New PINs do not match');
  if(r=='ok'){document.getElementById('pinOld').value='';document.getElementById('pinNew').value='';document.getElementById('pinNew2').value=''}
 };
 lockCheck();
 if(typeof setInterval==='function')setInterval(lockCheck,30000);
})();


// ===== 拼字遊戲 (spelling) =====
var SPELL_WORDS=(typeof window!=='undefined'&&window.SPELL_WORDS)||[];
var spell={enabled:false,words:{},day:'',today:0,queue:[],qday:''};
try{var _sp=JSON.parse(localStorage.getItem('chess_spell')||'null');if(_sp&&typeof _sp=='object')spell=_sp}catch(e){}
if(!spell.words)spell.words={}; if(!spell.queue)spell.queue=[];
function spellSave(){try{localStorage.setItem('chess_spell',JSON.stringify(spell))}catch(e){}}
function spellToday(d){d=d||new Date();var p=function(n){return(n<10?'0':'')+n};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
function spellAddDays(ds,n){var d=new Date(ds+'T12:00:00');d.setDate(d.getDate()+n);return spellToday(d)}
function spellDayReset(){var td=spellToday();if(spell.day!==td){spell.day=td;spell.today=0;spellSave()}}
// 每日題組：到期複習（錯多優先）＋新字（依序），共10題
function spellBuildQueue(today){
 var due=[],fresh=[];
 SPELL_WORDS.forEach(function(w,i){var s=spell.words[w];
  if(!s)fresh.push(w); else if(s.due&&s.due<=today)due.push(w);});
 due.sort(function(a,b){return (spell.words[b].err||0)-(spell.words[a].err||0)});
 var q=due.slice(0,10);
 for(var i=0;q.length<10&&i<fresh.length;i++)q.push(fresh[i]);
 return q;
}
function spellQueue(){
 spellDayReset();var td=spellToday();
 if(spell.qday!==td){spell.queue=spellBuildQueue(td);spell.qday=td;spellSave()}
 // 已完成（今天做過）的不再出：以 last==today 過濾
 return spell.queue.filter(function(w){var s=spell.words[w];return !(s&&s.last===td)});
}
function spellKind(w){var s=spell.words[w];if(!s)return'new';if(s.strengthen)return'strengthen';return'review'}
// 完成一題：errors=點錯次數。回傳金幣（每日上限10題；新字+5、複習/加強+2）
function spellReward(w){return spellKind(w)=='new'?5:2}
function spellComplete(w,errors,practice){
 var td=spellToday();spellDayReset();var reward0=spellReward(w);
 var s=spell.words[w]||{stage:0,err:0};
 s.last=td;s.err=errors;
 if(errors>=3){s.stage=0;s.strengthen=true;s.due=spellAddDays(td,1)}
 else{s.strengthen=false;var iv=[1,3,7,14][Math.min(s.stage,3)];s.due=spellAddDays(td,iv);s.stage=Math.min(s.stage+1,4)}
 spell.words[w]=s;
 var coins=0,reward=reward0;
 if(!practice&&spell.today<10){spell.today++;coins=reward;if(typeof heroAddCoins=='function'){heroAddCoins(reward,'拼對了！'+w.toUpperCase(),'Correct! '+w.toUpperCase());if(typeof heroBonusApply=='function')heroBonusApply()}}
 spellSave();return coins;
}
// 字母池：單字字母＋干擾（新字/加強+2、複習+3）
function spellPool(w,kind,rng){
 rng=rng||Math.random;
 var letters=w.split(''),need=(kind=='review')?3:2,alpha='abcdefghijklmnopqrstuvwxyz',added=0,guard=0;
 while(added<need&&guard++<200){var c=alpha[Math.floor(rng()*26)];
  if(w.indexOf(c)<0&&letters.indexOf(c)<0){letters.push(c);added++}}
 for(var i=letters.length-1;i>0;i--){var j=Math.floor(rng()*(i+1));var tmp=letters[i];letters[i]=letters[j];letters[j]=tmp}
 if(letters.join('')===w&&letters.length>1){var t2=letters[0];letters[0]=letters[1];letters[1]=t2}
 return letters;
}
// ===== UI =====
var spellCur=null,spellPos=0,spellErr=0,spellPractice=false,spellPhase='spell',spellPeeked=false;
function spellEl(id){return document.getElementById(id)}
function spellRenderBtn(){var b=spellEl('spellBtn');if(b){b.hidden=!spell.enabled;b.textContent=t('拼字','Spelling')}}
function spellOpen(){
 spellDayReset();
 var q=spellQueue();
 spellPractice=(spell.today>=10||q.length===0);
 if(spellPractice){
  // 練習：已學過的字隨機，或下一個新字
  var learned=SPELL_WORDS.filter(function(w){return spell.words[w]});
  var pool=learned.length?learned:SPELL_WORDS.slice(0,10);
  spellCur=pool[Math.floor(Math.random()*pool.length)];
 }else spellCur=q[0];
 spellErr=0;spellPos=0;spellPeeked=false;
 spellPhase='spell'; // 新字/加強/複習都直接拼，不先給答案
 spellEl('spellModal').hidden=false;spellRender();
 try{var au=new Audio('spell/'+spellCur+'.mp3');au.play()}catch(e){}
}
function spellRender(){
 var w=spellCur,kind=spellPractice?'review':spellKind(w);
 spellEl('spellTitle').textContent=t('拼字遊戲','Spelling');
 spellEl('spellProgress').textContent=spellPractice
  ?t('練習（不給金幣）','Practice (no coins)')
  :t('今天第 ','Today ')+(spell.today+1)+' / 10'+t(' 題','');
 spellEl('spellImg').src='spell/'+w+'.webp';
 spellEl('spellWord').textContent=(spellPhase=='peek')?w.toUpperCase():'';
 spellEl('spellStart').hidden=(spellPhase!=='peek');
 spellEl('spellStart').textContent=t('繼續拼！','Keep spelling!');
 spellEl('spellAudio').textContent=t('聽發音','Listen');
 spellEl('spellClose').textContent=t('關閉','Close');
 var slots=spellEl('spellSlots');slots.innerHTML='';
 for(var i=0;i<w.length;i++){var d=document.createElement('span');d.className='spellSlot';
  d.textContent=(i<spellPos)?w[i].toUpperCase():'';slots.appendChild(d)}
 var poolEl=spellEl('spellPool');poolEl.innerHTML='';
 if(spellPhase=='spell'){
  var usedCnt={};for(var u=0;u<spellPos;u++)usedCnt[w[u]]=(usedCnt[w[u]]||0)+1;
  spellPool(w,kind).forEach(function(c){
   var b=document.createElement('button');b.className='spellLetter';b.textContent=c.toUpperCase();
   if(usedCnt[c]>0){usedCnt[c]--;b.disabled=true;b.classList.add('used')}
   b.onclick=function(){spellPick(c,b)};poolEl.appendChild(b)});
 }
 spellEl('spellMsg').textContent=spellPhase=='peek'
  ?t('看一次，記住怎麼拼！','Look once and remember the spelling!')
  :(spellPractice?t('拼拼看！','Spell it!'):t('拼對 +'+spellReward(w)+' 金幣','Spell it for +'+spellReward(w)+' coins'));
}
function spellPick(c,btn){
 var w=spellCur;
 if(c===w[spellPos]){btn.disabled=true;btn.classList.add('used');spellPos++;
  var slots=spellEl('spellSlots').children;
  if(slots[spellPos-1])slots[spellPos-1].textContent=c.toUpperCase();
  if(spellPos>=w.length){
   var coins=spellComplete(w,spellErr,spellPractice);
   spellEl('spellMsg').textContent=coins>0
    ?t('太棒了！+'+coins+' 金幣','Great! +'+coins+' coins'):t('太棒了！','Great!');
   if(typeof render=='function')render();
   if(coins>0&&typeof rewardFlush=='function')rewardFlush(function(){if(!spellEl('spellModal').hidden)spellOpen()});
   else setTimeout(function(){if(!spellEl('spellModal').hidden)spellOpen()},1400);
  }
 }else{spellErr++;btn.classList.add('shake');
  setTimeout(function(){btn.classList.remove('shake')},450);
  // 新字/加強：累計點錯2次才顯示正確拼字看一次；複習/練習不給答案
  if(!spellPractice&&spellKind(w)!=='review'&&spellErr>=2&&!spellPeeked){
   spellPeeked=true;spellPhase='peek';spellRender()}}
}
function spellFillParent(){
 var e=spellEl('spellEnable');if(e)e.checked=!!spell.enabled;
 var l=spellEl('spellEnableLabel');if(l)l.textContent=t('拼字遊戲','Spelling game');
 var n=spellEl('spellNote');if(n)n.textContent=t('開啟後首頁出現拼字按鈕。每天10題、新字+5金幣、複習+2金幣，間隔複習。新字直接拼，錯2次才看一次答案。','Shows a Spelling button on the home screen. 10 words a day, +5 coins for new words, +2 for review, spaced review. New words are spelled right away; the answer shows once after 2 mistakes.');
}
(function(){
 var b=spellEl('spellBtn');if(b)b.onclick=spellOpen;
 var c=spellEl('spellClose');if(c)c.onclick=function(){spellEl('spellModal').hidden=true};
 var a=spellEl('spellAudio');if(a)a.onclick=function(){
  try{var au=new Audio('spell/'+spellCur+'.mp3');au.play()}catch(e){}};
 var s=spellEl('spellStart');if(s)s.onclick=function(){spellPhase='spell';spellRender(); // 已填字母保留
  try{var au=new Audio('spell/'+spellCur+'.mp3');au.play()}catch(e){}};
 var en=spellEl('spellEnable');if(en)en.onchange=function(){
  spell.enabled=en.checked;spellSave();spellRenderBtn();
  if(typeof parentEl=='function')parentEl('parentMsg').textContent=t('拼字遊戲：','Spelling game: ')+(spell.enabled?t('開啟','on'):t('關閉','off'))};
 spellRenderBtn();
})();


// ===== 寵物餵食卡片動畫 (v1.0.60) =====
var feedState=null,feedTimers=[];
function feedClearTimers(){feedTimers.forEach(function(id){if(typeof clearTimeout=='function')clearTimeout(id)});feedTimers=[]}
function feedEl(id){return document.getElementById(id)}
function feedShow(pet,food){
 feedClearTimers();feedState={pet:pet,food:food,phase:'card',fav:!!(food.fav&&food.fav==pet.id)};
 var m=feedEl('feedModal');if(!m)return;
 m.hidden=false;m.className='feedPhaseCard feedPet-'+pet.id;
 feedEl('feedPetImg').src='./hero/'+pet.id+'.webp?v=1075';
 var _ff=feedEl('feedFoodImg');_ff.src='./hero/'+food.id+'.webp?v=1075';_ff.style.left='';_ff.style.top='';_ff.style.transform='';_ff.style.opacity='';
 feedEl('feedPetName').textContent=t(pet.zh,pet.en);
 feedEl('feedFoodName').textContent=t('餵食：','Feeding: ')+t(food.zh,food.en);
 feedEl('feedAmt').textContent='';
 feedEl('feedHint').textContent='';
 var _fh=(typeof document.querySelector=='function')?document.querySelector('#feedModal .feedHearts'):null;
 if(_fh){_fh.className='feedHearts'+(feedState.fav?' fav':'');
  var _heart='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="#D6336C" stroke="#fff" stroke-width="1.2"/></svg>';
  var _n=feedState.fav?9:6,_hh='';
  for(var _i=0;_i<_n;_i++)_hh+='<span class="hb'+(_i%3+1)+'">'+_heart+'</span>';
  _fh.innerHTML=_hh;}
 feedTimers.push(setTimeout(feedEat,1000));
}
function feedPlaceFood(bite){
 var f=feedEl('feedFoodImg');if(!f||!feedState)return;
 var mouth=PET_MOUTH[feedState.pet.id]||{x:50,y:50};
 var stage=(typeof document.querySelector=='function')?document.querySelector('#feedModal .feedStage'):null;
 var pet=feedEl('feedPetImg'),mx,my;
 if(stage&&pet&&stage.getBoundingClientRect&&pet.getBoundingClientRect){
  var sr=stage.getBoundingClientRect(),pr=pet.getBoundingClientRect();
  if(sr.width>0&&pr.width>0){mx=(pr.left-sr.left)+pr.width*mouth.x/100;my=(pr.top-sr.top)+pr.height*mouth.y/100}
 }
 if(mx==null){mx=380*(0.5+(mouth.x-50)*0.0056);my=260*mouth.y/100}
 var off=[[95,75,1,1],[0,0,0.66,1],[0,0,0.33,1],[0,0,0.05,0]][bite]||[0,0,1,1];
 f.style.left=(mx+off[0])+'px';f.style.top=(my+off[1])+'px';
 f.style.transform='translate(-50%,-50%) scale('+off[2]+')';f.style.opacity=off[3];
}
function feedBite(n){
 if(!feedState||feedState.phase!='eat')return;feedState.bite=n;
 var m=feedEl('feedModal');if(m)m.className='feedPhaseEat feedBite'+n+' feedPet-'+feedState.pet.id;
 feedPlaceFood(n);
 feedEl('feedHint').textContent=n>=3?t('吃光了！','All gone!'):t('咬一口！','Chomp!');
}
function feedEat(){
 if(!feedState)return;feedState.phase='eat';feedState.bite=0;
 var m=feedEl('feedModal');if(m)m.className='feedPhaseEat feedBite0 feedPet-'+feedState.pet.id;
 feedPlaceFood(0);
 feedEl('feedHint').textContent=t('開動！','Yum!');
 feedTimers.push(setTimeout(function(){feedBite(1)},650));
 feedTimers.push(setTimeout(function(){feedBite(2)},1300));
 feedTimers.push(setTimeout(function(){feedBite(3)},1950));
 feedTimers.push(setTimeout(feedSettle,2600));
}
function feedSettle(){
 if(!feedState)return;feedState.phase='settle';
 var m=feedEl('feedModal');if(m)m.className='feedPhaseSettle feedHeartsBurst feedPet-'+feedState.pet.id;
 var _fh=(typeof document.querySelector=='function')?document.querySelector('#feedModal .feedHearts'):null;
 if(_fh){_fh.className='feedHearts'+(feedState.fav?' fav':'')+' heartsStep1';
  feedTimers.push(setTimeout(function(){if(feedState&&feedState.phase=='settle')_fh.className+=' heartsStep2'},500));
  feedTimers.push(setTimeout(function(){if(feedState&&feedState.phase=='settle')_fh.className+=' heartsStep3'},1000));}
 feedEl('feedAmt').textContent=t(feedState.food.zh+'剩餘 ×'+foodCount(feedState.food.id),feedState.food.en+' left: ×'+foodCount(feedState.food.id));
 feedEl('feedFoodName').textContent=feedState.fav
  ?t(feedState.pet.zh+'超愛！',feedState.pet.en+' loves it!')
  :t(feedState.pet.zh+'喜歡！',feedState.pet.en+' likes it!');
 feedEl('feedHint').textContent=t('點一下關閉','Tap to close');
}
function feedClose(){
 feedClearTimers();feedState=null;
 var m=feedEl('feedModal');if(m)m.hidden=true;
}
if(typeof document!=='undefined'&&document.getElementById('feedModal')){
 document.getElementById('feedModal').onclick=function(){
  if(feedState&&feedState.phase=='settle')feedClose();
 };
}

// 購買確認彈窗：確定才扣錢，取消不扣
var buyPending=null;
function buyConfirm(it){
 buyPending=it;
 var m=document.getElementById('buyModal');if(!m)return;
 document.getElementById('buyTitle').textContent=t('確定購買？','Buy this?');
 document.getElementById('buyImg').src='./hero/'+(it.kind?it.id:'thumb_'+it.id)+'.webp?v=1075';
 document.getElementById('buyName').textContent=t(it.zh,it.en);
 document.getElementById('buyPrice').innerHTML=COIN+' '+it.price+' '+t('金幣','coins');
 document.getElementById('buyAfter').textContent=t('買完剩 ','After buying: ')+(hero.coins-it.price).toLocaleString()+' '+t('金幣','coins');
 document.getElementById('buyYes').textContent=t('確定購買','Buy');
 document.getElementById('buyNo').textContent=t('取消','Cancel');
 m.hidden=false;
}
function buyClose(){var m=document.getElementById('buyModal');if(m)m.hidden=true;buyPending=null}
if(typeof document!=='undefined'&&document.getElementById('buyYes')){
 document.getElementById('buyNo').onclick=buyClose;
 document.getElementById('buyYes').onclick=function(){
  var it=buyPending;buyClose();if(!it)return;
  if(it.kind){
   if(hero.coins<it.price)return;
   if(it.kind=='toy'&&hero.petToys.indexOf(it.id)>=0)return;
   hero.coins-=it.price;
   if(it.kind=='food'){
    if(!hero.foodBag)hero.foodBag={};
    hero.foodBag[it.id]=(hero.foodBag[it.id]||0)+1;
    flashMsg=t('買到 '+it.zh+'！放進背包了（持有 ×'+hero.foodBag[it.id]+'）','Bought '+it.en+'! In your bag (×'+hero.foodBag[it.id]+')');
    heroSave();heroRenderShop();render();
    return;
   }else{
    hero.petToys.push(it.id);hero.petToysShown.push(it.id);
    flashMsg=t('買到 ','Bought ')+t(it.zh,it.en)+'！';
   }
   heroSave();heroRenderShop();render();return;
  }
  if(!heroUnlocked(it)||hero.coins<it.price||hero.owned.indexOf(it.id)>=0)return;
  hero.coins-=it.price;hero.owned.push(it.id);hero.equipped[it.slot]=it.id;heroTryOn=null;
  flashMsg=t('買到 ','Bought ')+t(it.zh,it.en)+'！';
  heroSave();heroCheckQuests();heroRenderShop();render();rewardFlush();
 };
}


// ===== 食物背包選食物餵食 (v1.0.63) =====
function feedPickOpen(){
 if(!heroOn||!hero||!hero.equipped.pet)return;
 var pet=heroItem(hero.equipped.pet);if(!pet)return;
 var m=document.getElementById('feedPickModal');if(!m)return;
 document.getElementById('feedPickTitle').textContent=t('選食物餵'+pet.zh,'Pick food for '+pet.en);
 document.getElementById('feedPickClose').textContent=t('關閉','Close');
 var grid=document.getElementById('feedPickGrid');grid.innerHTML='';
 PET_SUPPLIES.forEach(function(it){
  if(it.kind!='food')return;
  var n=foodCount(it.id),isFav=petFavFood(it);
  var card=document.createElement('div');card.className='heroCard'+(isFav?' heroFavCard':'');
  var favBadge=isFav?'<div class="heroFavBadge">♥ '+t(pet.zh+'最愛',pet.en+"'s favorite")+'</div>':'';
  card.innerHTML='<img src="./hero/'+it.id+'.webp?v=1075"><div class="heroName">'+t(it.zh,it.en)+'</div>'+favBadge
   +'<div class="heroStatus">'+t('持有 ×'+n,'Owned ×'+n)+'</div>';
  var btn=document.createElement('button');
  btn.className=n>0?'feedPickFeedBtn':'feedPickBuyBtn';
  btn.textContent=n>0?t('餵食','Feed'):t('去商店買','Buy in Shop');
  btn.onclick=function(ev){
   if(ev&&ev.stopPropagation)ev.stopPropagation();
   if(foodCount(it.id)>0)feedFromBag(it.id);
   else{feedPickClose();heroFilter='supplies';heroRenderShop()}
  };
  card.appendChild(btn);grid.appendChild(card);
 });
 m.hidden=false;
}
function feedPickClose(){var m=document.getElementById('feedPickModal');if(m)m.hidden=true}
function feedFromBag(foodId){
 if(!heroOn||!hero||!hero.equipped.pet)return;
 var food=petSupply(foodId),pet=heroItem(hero.equipped.pet);
 if(!food||food.kind!='food'||!pet||foodCount(foodId)<=0)return;
 hero.foodBag[foodId]--;
 if(hero.foodBag[foodId]<=0)delete hero.foodBag[foodId];
 heroSave();feedPickClose();heroRenderShop();render();
 feedShow(pet,food);
}
if(typeof document!=='undefined'&&document.getElementById('feedBtn')){
 document.getElementById('feedBtn').onclick=feedPickOpen;
}
if(typeof document!=='undefined'&&document.getElementById('feedPickClose')){
 document.getElementById('feedPickClose').onclick=feedPickClose;
}
