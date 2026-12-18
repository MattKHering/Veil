'use strict';
const $=id=>document.getElementById(id);
const src=$('source'),out=$('output'),terms=$('terms'),approved=$('approved'),copy=$('copy'),go=$('go'),result=$('result-panel');
let total=0,breakdown={},ready=false,useExperimental=false,indexMode=false;
const manualIndexes=new Map();
const activeScrub=(...args)=>(useExperimental?scrub110:scrub)(...args);
function showFormat(){ $('index-toggle').setAttribute('aria-pressed',String(indexMode));$('active-format').textContent=indexMode?'Format: Indexed labels':'Format: X masks'; }
$('index-toggle').onclick=()=>{indexMode=!indexMode;showFormat();reset();};
function showEngine(){const v=useExperimental?'1.10':'1.9';$('active-engine').textContent='Engine '+v+(useExperimental?' · Context-aware (experimental)':' · Aggressive');$('engine-version').textContent='Engine '+v;$('engine-toggle').textContent=useExperimental?'Use Engine 1.9':'Enable Engine 1.10';$('engine-toggle').setAttribute('aria-pressed',String(useExperimental));}
$('engine-toggle').onclick=()=>{useExperimental=!useExperimental;showEngine();reset();};
function count(){
 $('count').textContent=src.value.length.toLocaleString()+' characters';
 $('result-count').textContent=ready?out.value.length.toLocaleString()+' characters':'';
 go.disabled=!src.value.trim();
 $('clear').disabled=!(src.value||out.value||terms.value||!$('strict').checked||indexMode);
 $('sample').hidden=!!src.value;
}
function invalidate(){approved.checked=false;copy.disabled=true;$('check').textContent=''}
function summary(){const box=$('summary');box.replaceChildren();for(const [k,v] of Object.entries(breakdown)){const chip=document.createElement('span');chip.textContent=k+': '+v;box.append(chip)}if(!total)box.textContent='No automatic matches.'}
function showReady(value){ready=value;result.dataset.ready=String(value);$('empty').hidden=value;out.hidden=!value;$('review').hidden=!value;count()}
function reset(){manualIndexes.clear();setMascot('idle');invalidate();out.value='';total=0;breakdown={};summary();$('status').textContent='';$('input-status').textContent='';showReady(false)}
src.oninput=terms.oninput=reset;$('strict').onchange=reset;
out.oninput=()=>{invalidate();$('status').textContent='Result edited. Review before copying.';count()};
approved.onchange=()=>{copy.disabled=!approved.checked||!out.value.trim()};
function sanitizeNow(){
 if(!src.value.trim())return;
 if(src.value.length>150000||terms.value.length>4000){$('input-status').textContent='Use up to 150,000 characters of text and 4,000 characters of custom terms.';return}
 invalidate();manualIndexes.clear();$('input-status').textContent='';
 try{[out.value,total,breakdown]=activeScrub(src.value,terms.value,$('strict').checked,indexMode)}catch{reset();$('input-status').textContent='Could not sanitize this text. Try a smaller section.';return}
 summary();$('status').textContent=total?total+' automatic redaction'+(total===1?'':'s')+'. Review the result.':'No automatic redactions found. Check the text carefully.';
 showReady(true);out.scrollTop=0;setMascot('done');
 if(window.matchMedia('(max-width: 760px)').matches){src.blur();$('result-title').focus({preventScroll:true});result.scrollIntoView({block:'nearest',behavior:'instant'})}
}
let pendingSanitize=0,mascotTimer=0,previousState='idle';
function setMascot(state){
 clearTimeout(mascotTimer);
 if(state==='idle'){clearTimeout(pendingSanitize);pendingSanitize=0;go.disabled=!src.value.trim();}
 const area=$('mascot-area');
 area.dataset.state=state;
 $('mascot-caption').textContent=({idle:'Ready',working:'Scraping…',done:'Review text',wave:'Hello!'})[state]||'Ready';
 if(state==='done')mascotTimer=setTimeout(()=>{area.dataset.state='review';},1400);
}
function sanitize(){
 if(!src.value.trim()||pendingSanitize)return;
 if(src.value.length>150000||terms.value.length>4000){sanitizeNow();return;}
 invalidate();setMascot('working');go.disabled=true;
 // A short local animation is cosmetic; completion comes only after the actual engine returns.
 pendingSanitize=setTimeout(()=>{pendingSanitize=0;go.disabled=false;sanitizeNow();},240);
}
$('mascot-wave').onclick=()=>{
 if(pendingSanitize)return;
 const area=$('mascot-area');previousState=ready?'review':'idle';
 setMascot('wave');mascotTimer=setTimeout(()=>{area.dataset.state=previousState;$('mascot-caption').textContent=ready?'Review text':'Ready';},1250);
};
go.onclick=sanitize;
src.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();sanitize()}});
$('sample').onclick=()=>{if(src.value)return;src.value='Ticket #004829 | Customer: Northwind Fabrication LLC\nContact: Maya Chen <maya@example.com>\n\nMaya reported that the packing slip prints twice when closing WO-9135. The issue affects part number AX-420B on PO #71025 and sales order SO-5841.\n\nInvoice: INV-80012\nPlease check the print queue and call (202) 555-0147.';reset()};
copy.onclick=async()=>{if(!approved.checked||!ready||!out.value.trim())return;const v=out.value;try{await navigator.clipboard.writeText(v);if(out.value===v&&approved.checked)$('status').textContent='Copied to clipboard.'}catch{out.focus();out.select();$('status').textContent='Text selected. Use your device’s Copy command.'}};
$('manual').onclick=()=>{const a=out.selectionStart,b=out.selectionEnd;if(a===b){$('check').textContent='Select text in the sanitized result first.';return}let replacement='XXXXXXX';if(indexMode){const key=out.value.slice(a,b).normalize('NFKC').trim().replace(/\s+/gu,' ').toLowerCase();if(!manualIndexes.has(key)){let n=manualIndexes.size+1;while(out.value.includes('[Manual '+n+']')||[...manualIndexes.values()].includes(n))n++;manualIndexes.set(key,n);}replacement='[Manual '+manualIndexes.get(key)+']';}out.setRangeText(replacement,a,b,'end');out.oninput();out.focus()};
$('rescan').onclick=()=>{const text=indexMode?out.value.replace(/\[(?:Name|Company|Alias|Email|Phone|WO|PO|SO|Invoice|Part|Ticket|ID|Address|Location|Date|Network|Secret|Link|Financial|Custom|Manual) [1-9]\d*\]/g,' '):out.value;const candidate=text.replace(/\b(?:Ticket|WO|PO|SO)?X{3,}\b/gi,' ');try{const [,n]=activeScrub(candidate,terms.value,$('strict').checked);$('check').textContent=n?n+' remaining pattern match'+(n===1?'':'es')+'. Review for identifying details.':'No remaining rule matches. This is not a guarantee of anonymity.'}catch{$('check').textContent='Unable to check this text.'}};
function erase(){useExperimental=false;indexMode=false;showEngine();showFormat();src.value=terms.value='';$('strict').checked=true;$('settings').open=false;reset()}
$('clear').onclick=()=>{erase();src.focus()};
window.addEventListener('pagehide',erase);
window.addEventListener('pageshow',e=>{if(e.persisted)erase()});
const modal=$('help-dialog');$('help').onclick=()=>modal.showModal();$('close').onclick=()=>modal.close();
reset();

showEngine();

showFormat();
