
'use strict';
const $=id=>document.getElementById(id);
const icons={help:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1m0 3h.01",file:"M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h6",shield:"M12 2 3 6v6q0 6 9 10 9-4 9-10V6zM8 12l3 3 5-6",flask:"M9 3h6m-5 0v7L4 20q0 1 2 1h12q2 0 2-1l-6-10V3M8 14h8",trash:"M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7",star:"M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9M19 2v6m-3-3h6",copy:"M8 8h13v13H8zM4 16H3V3h13v1",sliders:"M3 7h3m4 0h11M3 17h11m4 0h3M6 5h4v4H6zm8 10h4v4h-4z",lock:"M5 10h14v11H5zm3 0V7a4 4 0 1 1 8 0v3m-4 5v2"};
for(const e of document.querySelectorAll('[data-i]'))e.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[e.dataset.i]+'"/></svg>');
for(let j=0;j<16;j++)for(let i=0;i<48;i++){
let x=i*6.2+2,y=55+(j-7)*3+27*Math.sin(i*.145+j*.12);
$('wave').insertAdjacentHTML('beforeend','<circle cx="'+x+'" cy="'+y+'" r="'+(.45+1.7*Math.sin(i*Math.PI/48))+'" fill="hsl('+(246+j)+' 82% '+(60+j*1.8)+'%)"/>')}
const src=$('source'),out=$('output'),terms=$('terms'),statusBox=$('status');
let total=0, breakdown={};
const approved=$('approved');
function invalidate(){approved.checked=false;$('copy').disabled=true;$('check').textContent=''}
approved.onchange=()=>{$('copy').disabled=!approved.checked};
function showSummary(){const box=$('summary');box.replaceChildren();for(const [k,v] of Object.entries(breakdown)){const chip=document.createElement('span');chip.textContent=k+': '+v;box.append(chip)}}
function count(){let n=(src.hidden?out:src).value.length;$('count').textContent=n.toLocaleString()+' character'+(n===1?'':'s');$('sample').hidden=!!src.value}
function show(review){
src.hidden=review;$('review').hidden=!review;
$('copy').hidden=!review;
out.hidden=!review;$('go').hidden=review;
$('original').setAttribute('aria-pressed',!review);$('result').setAttribute('aria-pressed',review);
statusBox.textContent=review?total+' automatic redactions. Check for missed details and edit below before copying.':'';count()}
function reset(){invalidate();breakdown={};total=0;showSummary();out.value='';$('result').disabled=true;show(false)}
src.oninput=terms.oninput=reset;$('strict').onchange=reset;out.oninput=()=>{invalidate();statusBox.textContent='Edited. Check for missed details before copying.';count()};
$('original').onclick=()=>show(false);$('result').onclick=()=>show(true);
$('go').onclick=()=>{
if(!src.value.trim()){statusBox.textContent='Paste text or try the sample first.';src.focus();return}
if(src.value.length>150000||terms.value.length>4000){statusBox.textContent='Split the text into sections under 150,000 characters and limit custom terms to 4,000 characters.';return}
invalidate();[out.value,total,breakdown]=scrub(src.value,terms.value,$('strict').checked);showSummary();$('result').disabled=false;show(true);out.scrollTop=0};
$('sample').onclick=()=>{src.value='Ticket #004829 | Customer: Northwind Fabrication LLC\nContact: Maya Chen <maya@example.com>\n\nMaya reported that the packing slip prints twice when closing WO-9135. The issue affects part number AX-420B on PO #71025 and sales order SO-5841.\n\nInvoice: INV-80012\nPlease check the print queue and call (202) 555-0147.';reset()};
$('copy').onclick=async()=>{let v=out.value;if(!approved.checked)return;if(!v){statusBox.textContent='There is no text to copy.';return}
try{await navigator.clipboard.writeText(v);if(out.value===v)statusBox.textContent='Copied to clipboard.'}
catch{out.focus();out.select();statusBox.textContent='Text selected. Use your device’s Copy command.'}};
$('manual').onclick=()=>{const a=out.selectionStart,b=out.selectionEnd;if(a===b){$('check').textContent='Select the text you want to redact first.';return}out.setRangeText('[Redacted]',a,b,'end');out.oninput();out.focus()};
$('rescan').onclick=()=>{const candidate=out.value.replace(/\[(?:[A-Za-z]+ \d+|WO [x./_-]+|Redacted)\]/g,' ');const [,n]=scrub(candidate,terms.value,$('strict').checked);$('check').textContent=n?n+' additional pattern matches. Review the output and redact any identifying details.':'No additional rule matches. This does not guarantee anonymity.';};
function erase(){src.value=terms.value='';$('strict').checked=true;reset()}
$('clear').onclick=()=>{erase();src.focus()};window.addEventListener('pagehide',erase);
const modal=document.querySelector('dialog');$('help').onclick=()=>modal.showModal();$('close').onclick=()=>modal.close();
