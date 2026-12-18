const VEIL_ENGINE_110_VERSION='1.10';
function scrub110(raw,custom,strict=true,indexMode=false,indexState=new Map()){
const norm=x=>x.normalize('NFKC').replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g,'').replace(/[\u2010-\u2015]/g,'-');
const s=norm(raw), hits=[],aliases=new Set(),phrases=new Set(),technical=[];
for(const re of [/\b(?:error(?: code)?|HRESULT|stop code)\s*[:=]?\s*(?:0x[\da-f]+|\d{1,8})\b/gi,/\b(?:HTTP|HTTPS|SQL error)\s+\d{3,5}\b/gi,/\b(?:Windows|macOS|Ubuntu|Android|iOS|version|build|NET)\s+\d[\w.]*(?:[ \t]+\d{2}H[12])?\b/gi,/\b(?:CPU|GPU|RAM|SQL|HTTP|HTTPS|API|ERP|UI|PDF|MAC|IPv[46])\b/g,/\b\d+(?:\.\d+)?\s*(?:seconds?|minutes?|hours?|milliseconds?|labels?|jobs?|attempts?|copies|pages|times|pieces|came out|GB|MB|KB|TB)\b/gi,/\b\d+(?:\.\d+)?(?=%)/g,/\b(?:quantity should be|screen shows|approximately|out of)\s+\d+(?:\.\d+)?\b/gi])for(const m of s.matchAll(re))technical.push([m.index,m.index+m[0].length]);
for(const re of [
/\bHTTP(?:\/[123](?:\.\d)?)?\s+[1-5]\d{2}(?:[ \t]+(?:Bad Gateway|Not Found|Internal Server Error|Service Unavailable|Unauthorized|Forbidden|OK|Gateway Timeout))?/gi,
/\bSQLSTATE\s+[A-Z0-9]{5}\b/gi,
/\b(?:SQL Server error|error code)\s+(?:\d{1,8}|[A-Z][A-Z0-9_]{2,40})\b/gi,
/\b(?:application version|version|\.NET Framework|NET Framework|TLS|SSL)\s+v?\d+(?:\.\d+){0,5}(?:-[a-z0-9]+(?:\.[a-z0-9]+)*)?\b/gi,
/\bWindows\s+\d+(?:\s+(?:Enterprise|Professional|Pro|Home|Education|Server))?(?:\s+\d{2}H[12])?\b/gi,
/\b\d{2}-bit operating system\b/gi,
/\b\d{1,3}(?:,\d{3})+(?:\.\d+)?\s*(?:ms|seconds|milliseconds)\b/gi,
/\b\d+\s+(?:transactions|failed|were allocated)\b/gi,
/\b(?:the other|tested)\s+\d+\b/gi
])for(const m of s.matchAll(re))technical.push([m.index,m.index+m[0].length]);

for(const re of [
/\bHTTP(?:\/[123](?:\.\d)?)?\s+[1-5]\d{2}(?:[ \t]+(?:Too Many Requests|Bad Request|Bad Gateway|Gateway Timeout|Not Found|Internal Server Error|Service Unavailable|Unauthorized|Forbidden|OK))?/gi,
/\b(?:gRPC status\s+\d{1,2}\s+[A-Z_]+|ORA-\d{5}|PostgreSQL error\s+\d{3,6}|errno\s+\d{1,5})\b/gi,
/\b(?:Windows Server\s+\d{4}(?:\s+(?:Standard|Datacenter|Essentials))?|Ubuntu\s+\d+(?:\.\d+){1,3}(?:\s+LTS)?|(?:Python|Node\.js|Chrome|Firefox|Edge|application release)\s+v?\d+(?:\.\d+){0,5}(?:-[\w.-]+)?(?:\+[\w.-]+)?)\b/gi,
/\b(?:UTF-8|SHA-256|AES-256|64-bit architecture|NULL|INFO|WARN|ERROR|DEBUG)\b/g,
/\b\d+(?:,\d{3})*(?:\.\d+)?\s*(?:Mbps|Gbps|ms|MB|GB|KB|TB|parts|pieces|rejected pieces|amps|volts|PSI|inches|°[CF])(?=$|[^\p{L}\p{N}])/giu,
/\b(?:CPU load|expected|discrepancy is)\s+\d+(?:,\d{3})*(?:\.\d+)?(?:\s+versus\s+\d+(?:,\d{3})*(?:\.\d+)?)?\b/gi,
/\b\d+(?:\.\d+)?(?:\s*[x×]\s*\d+(?:\.\d+)?){1,3}\s+inches\b/gi,
/\b(?:duration|retries|available|requested)=\d+(?:\.\d+)?(?:ms)?\b/gi,
/\bcode=E_[A-Z_0-9]+\b/g
])for(const m of s.matchAll(re))technical.push([m.index,m.index+m[0].length]);

for(const re of [
/\b(?:WebSocket close code|exit code|Win32 error|MySQL error|errno)\s+-?\d+\b/gi,
/\bSQLite error\s+SQLITE_[A-Z_]+\b/g,
/\bNTSTATUS\s+0x[\da-f]+\b/gi,
/\bexception\s+[A-Za-z_][\w]*(?:\.[A-Za-z_][\w]*)+\b/gi,
/\b(?:signal\s+SIG[A-Z]+|HTTP\/[123](?:\.\d)?|UTF-16LE|SHA-512|AES-256-GCM|RSA-2048|DDR5-\d+)\b/g,
/\b(?:Debian|Java|TypeScript|PostgreSQL|Docker|Kubernetes|React|OAuth|SAML)\s+v?\d+(?:\.\d+){0,5}\b/gi,
/\b(?:TCP|UDP)\s+port\s+\d{1,5}\b/gi,
/\bPCIe\s+\d+(?:\.\d+)?\s+x\d+\b/gi,
/\b\d+(?:,\d{3})*(?:\.\d+)?\s*(?:GHz|MHz|GiB|MiB|KiB|GB\/s|requested parts|available parts)\b/gi,
/\b(?:p\d{2,3}\s+latency|reproduced on\s+\d+\s+of\s+\d+\s+attempts|retry count from\s+\d+\s+to\s+\d+|rather than\s+0)\b/gi
])for(const m of s.matchAll(re))technical.push([m.index,m.index+m[0].length]);


// Protect domain phrases from weak identity guesses, not explicit identifiers.
const vocabulary=/\b(?:packing slips?|sales orders?|work orders?|purchase orders?|bills? of materials|work cent(?:er|re)s?|quality control|shipping labels?|material allocation|partial shipments?|production schedules?|inventory adjustments?|print queues?|browser cache|user permissions|report templates?|job costing|certificates? of conformance|shipping permissions|packing slip templates?|shipping tabs?|shipment quantity|order quantity|print packing slips?)\b/gi;
const domain=[...s.matchAll(vocabulary)].map(m=>[m.index,m.index+m[0].length]);
for(const re of [
/^[ \t]*\d{1,3}[.)](?=[ \t]+[\p{L}])/gmu,
/\b(?:quantity of|quantity is|quantity should be|quantity was|quantity shows|instead of|expected|received|shipped|allocated|remaining quantity of)\s+\d+(?:,\d{3})*(?:\.\d+)?\b/gi,
/\b\d+(?:,\d{3})*(?:\.\d+)?\s+(?:out of|of)\s+\d+(?:,\d{3})*(?:\.\d+)?\s+(?:attempts?|tries|pieces|parts|records|transactions|tests)\b/gi,
/\b(?:expected|ordered|requested)\s+\d+(?:\.\d+)?\s+(?:but|and)\s+(?:received|shipped|allocated|available|got)\s+\d+(?:\.\d+)?\b/gi
])for(const m of s.matchAll(re))technical.push([m.index,m.index+m[0].length]);
const domainOverlap=(a,b)=>domain.some(([x,y])=>a<y&&b>x);
const explicitIdentity=(a)=>/\b(?:customer(?: name)?|company(?: name)?|organization|contact(?: name)?|full name|name|first name|last name|user(?:name)?|employee|vendor|supplier|client|owner|account name|reported by|requested by|assigned to)\s*[:=]\s*$/i.test(s.slice(Math.max(0,a-80),a));

const ordinary=/^(?:packing|slip|slips|select|navigate|save|reproduce|shipment|shipments|inventory|shipping|production|accounting|support|system|operations|billing|database|application|error|issue|problem|report|totals|floor|customer|work|order|print|printing|quantity|windows|version|http|https|sql|cpu|gpu|ram|net|gb|mb|kb|tb|mac|ipv6|ipv4|framework|enterprise|sqlstate|tls|ssl|gateway|bad|regards|morning|spring|allocation|reconciliation|internal|technical|findings|logs|log|urgent|still|already|apparently|currently|initially|also)$/i;
const fold=x=>x.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const grammatical=(a,b)=>/^(?:will|may)$/i.test(s.slice(a,b))&&/^\s+(?:try|check|look|send|call|test|update|run|restart|review|follow|contact|be|have|do|get|make|need|not|let|see|return|confirm|wait)\b/i.test(s.slice(b))||/^hope$/i.test(s.slice(a,b))&&/^\s+(?:this|that|it|we|you|they|to|for)\b/i.test(s.slice(b));
const ordinaryUse=(a,b)=>{
 const w=s.slice(a,b).toLowerCase(),left=s.slice(Math.max(0,a-65),a),right=s.slice(b);
 return w==='june'&&/\b(?:in|during|since|last|next|this)\s*$/i.test(left)
 || w==='chase'&&/^\s+(?:down|the|this|that)\b/i.test(right)
 || w==='park'&&/^\s+(?:the|this|that|it)\b/i.test(right)
 || w==='doc'&&/^\s+file\b/i.test(right)
};
const markVerb=(a,b)=>/^mark$/i.test(s.slice(a,b))&&/^\s+(?:this|that|it|them|the|these|those)\b/i.test(s.slice(b));
const add=(a,b,k,replacement=null)=>{if((k==='Name'||k==='Alias'||k==='Company')&&domainOverlap(a,b)&&!explicitIdentity(a)){return;}if((k==='Alias'||k==='Name')&&(markVerb(a,b)||ordinaryUse(a,b)))return;if((k==='Alias'||k==='Name')&&technical.some(([start,end])=>a>=start&&b<=end))return;if((k==='Alias'||k==='Name')&&grammatical(a,b))return;hits.push({a,b,k,replacement})};

function scan(k,re,n=0,generic=false){
 for(const m of s.matchAll(new RegExp(re.source,re.flags.includes('d')?re.flags:re.flags+'d'))){
 let v=m[n].trim();if(!v)continue;
 if(k==='Name'&&ordinary.test(v))continue;
 if(k==='Name'&&/^(?:he|she|they|we|i|it|you|customer|client|user|someone|anyone|everyone|the|this|that)$/i.test(v))continue;
 if(/^(?:PO|SO|WO|PN|SKU|ID|INV|IT|PDF|ERP|API|SQL|UI|USA|Work Order|Purchase Order|Sales Order|Part Number|Ticket Number|Invoice Number|Customer Name|Company Name|Order Number|Serial Number|Contact Name|User Name|Support Ticket)$/i.test(v)&&m[0]===v&&k!=='Custom')continue;
 let a=m.indices[n][0]+m[n].indexOf(v);
 if((k==='Name'||k==='Company')&&/=\s*$/.test(s.slice(Math.max(0,a-4),a))&&/\s+[\w]+[=:]/.test(v))v=v.split(/\s+(?=[\w]+[=:])/)[0];
 if((k==='Name'||k==='Company')&&domainOverlap(a,a+v.length)&&!explicitIdentity(a))continue;
 if((generic||k==='Date'||k==='Name'||k==='Network')&&technical.some(([start,end])=>a>=start&&a+v.length<=end))continue;
 add(a,a+v.length,k,k==='Phone'?(/[a-z]/i.test(v)&&! /\d/.test(v)?'XXXXXXXXXX':v.replace(/[\p{L}\p{N}]/gu,'X')):null);
 if((k==='Name'||k==='Company')&&!/[@\\\d]/.test(v)&&!ordinary.test(v)){if(v.length>=2&&v.length<=120)phrases.add(v.toLowerCase());}
 if((k==='Name'||k==='Company')&&!/[@\\\d]/.test(v))for(let w of v.split(/[^\p{L}]+/u))if(w.length>=3&&!ordinary.test(w)&&!/^(the|and|for|from|with|inc|llc|ltd|corp|company|work|order|part|ticket|support|service|customer|sales|please|team|error|issue|system|invoice|purchase|does|not|new|has|was|cannot|when|after|before|open|closed|failed|unable|missing|number|request|case|status|update|print|printing|line|item|details|name|contact|address|email|phone|total|date|amount|description|notes|problem|resolution|steps|expected|actual|results|priority|high|low|medium|production|operations|shipping|billing|report|user|help|desk|portal|page|screen|manager|department|login|access|denied|button)$/i.test(w))aliases.add(fold(w));
 }}
for(let term of new Set(norm(custom).split('\n').map(v=>v.trim()).filter(Boolean))){
 let re=new RegExp(term.replace(/[.*+?^$()|[\]\\]/g,'\\$&'),'giu');scan('Custom',re)}

const word = "[\\p{L}][\\p{L}\\p{M}'’&-]*";
const boundaryWord = "(?!(?:a|an|the|at|from|in|on|with|to|for|and|by|when|that|issue|ticket|reported|called|contact|spoke|works)\\b)";
const entityWord = boundaryWord + word;
const entity = entityWord + "(?:[ \\t]+" + entityWord + "){0,5}?";
const suffix = "(?:llc|llp|ltd|inc|plc|corp(?:oration)?)";
const reportingVerb = "(?:reported|called|asked|said|emailed|confirmed|requested|noticed|wrote|mentioned|explained|stated)";
// Clear grammatical boundaries allow lowercase names and organizations to be matched separately.
const affiliation = new RegExp("\\b(" + entityWord + "(?:[ \\t]+" + entityWord + "){0,3})[ \\t]+(?:at|from)[ \\t]+(?:the[ \\t]+)?(" + entity + "(?:,?[ \\t]+" + suffix + ")?)(?=[ \\t]+" + reportingVerb + "\\b)", "giu");
scan('Name', affiliation, 1);
scan('Company', affiliation, 2);
scan('Company', new RegExp("\\b(" + entity + ",?[ \\t]+" + suffix + ")\\b", "giu"), 1);
scan('Location', new RegExp("\\b(?:at|from|in|to|near|inside)[ \\t]+(?:(?:the|their|our|your)[ \\t]+)?(" + entity + ")[ \\t]+(?:plant|facility|warehouse|campus|branch|depot|office)\\b", "giu"), 1);


// Informal notes: use surrounding grammar rather than capitalization alone.
const personWord = "(?!(?:the|a|an|this|that|he|she|they|we|i|it|someone|anyone|customer|client|user|support|team|staff|company|vendor|about|regarding|at|from|in|on|for|to|with|and|is|was|are|were|said|reported|mentioned|confirmed|called|asked|wrote|explained|stated|noted|noticed|today|yesterday|tomorrow|morning|afternoon)\\b)" + word;
const person = personWord + "(?:[ \\t]+" + personWord + "){0,2}?";
const timeBoundary = "(?:this[ \\t]+(?:morning|afternoon|evening|week)|today|yesterday|last[ \\t]+(?:night|week)|about|regarding|because|and|said|reported|called|mentioned|confirmed|asked|explained|stated)";
// A caller and requested person are separate names, even in lowercase notes.
scan('Name',new RegExp("\\b("+personWord+")[ \\t]+called[ \\t]+and[ \\t]+asked[ \\t]+for[ \\t]+","giu"),1);
scan('Name',new RegExp("\\bcalled[ \\t]+and[ \\t]+asked[ \\t]+for[ \\t]+("+person+")(?=[,.!?;\\n]|[ \\t]+(?:was|is|but|who|and)\\b|$)","giu"),1);
const casualCompany = new RegExp("\\b(?:call[ \\t]+from|heard[ \\t]+from|spoke[ \\t]+(?:to|with)|talked[ \\t]+(?:to|with)|email[ \\t]+from|message[ \\t]+from)[ \\t]+(" + person + ")[ \\t]+(?:at|from)[ \\t]+(?:the[ \\t]+)?(" + entity + ")(?=[ \\t]+" + timeBoundary + "\\b|[,.!?;\\n]|$)", "giu");
scan('Name',casualCompany,1);
scan('Company',casualCompany,2);
scan('Name',new RegExp("\\b(?:according[ \\t]+to|spoke[ \\t]+(?:to|with)|talked[ \\t]+(?:to|with)|call[ \\t]+from|heard[ \\t]+from)[ \\t]+(" + person + ")(?=[ \\t]+(?:at|from|about|regarding|said|reported|mentioned|confirmed|today|yesterday)\\b|[,;.!?\\n]|$)","giu"),1);
scan('Name',new RegExp("\\b(" + personWord + ")[ \\t]+(?:said|reported|mentioned|confirmed|emailed|requested|explained|stated|wants)[ \\t]+","giu"),1);


// Additional conversational clues.
scan('Name',new RegExp("\\b("+personWord+")[ \\t]+(?:noticed|sent|tried|thinks|confirms|goes by|over at|says)[ \\t]+","giu"),1);
scan('Name',new RegExp("\\b(?:last name|surname)[ \\t]+is[ \\t]+("+person+")(?=[.,;!?\\n]|$)","giu"),1);
scan('Name',new RegExp("\\b(?:manager|supervisor|technician|operator|contact)[ \\t]+is[ \\t]+("+person+")(?=[.,;!?\\n]|$)","giu"),1);
scan('Name',new RegExp("\\b("+personWord+")[’']s[ \\t]+(?:desk|email|phone|computer|last name)\\b","giu"),1);
scan('Name',new RegExp("\\b"+personWord+"[ \\t]+(?:goes by|also called|nickname is)[ \\t]+("+personWord+")\\b","giu"),1);
scan('Company',new RegExp("(?:^|[\\n.!?][ \\t]*)("+entityWord+"(?:[ \\t]+(?:"+entityWord+"|&)){0,8}?)[ \\t]+is[ \\t]+the[ \\t]+(?:customer|client|vendor|supplier)\\b","giu"),1);
scan('Company',new RegExp("\\b(?:over at)[ \\t]+("+entity+")(?=[ \\t]+(?:says|said|reported|mentioned|confirmed)\\b)","giu"),1);

// Explicit name rosters, including non-Latin scripts and initials.
for(const m of s.matchAll(/(?:^|\n)[ \t]*(?:people involved|contacts|participants|affected users|employees|attendees|names)[ \t]*:[ \t]*\n((?:[ \t]*[\p{L}\p{M}.'’ -]{1,80}(?:\n|$)){1,30})/giu)){
 const start=m.index+m[0].indexOf(m[1]);
 for(const line of m[1].matchAll(/^[ \t]*([\p{L}\p{M}.'’ -]+?)[ \t]*$/gmu)){
 const v=line[1].trim();if(!v||ordinary.test(v))continue;
 const a=start+line.index+line[0].indexOf(v);
 add(a,a+v.length,'Name');phrases.add(v.toLowerCase());
 for(const w of v.split(/[^\p{L}\p{M}]+/u))if(w.length>=2&&!/^(de|del|la|le|van|von|da|do)$/i.test(w)&&!ordinary.test(w))aliases.add(fold(w));
 }}
scan('Company',/(?:^|\n)[ \t]*([\p{L}\p{M}][\p{L}\p{M} &'’.-]{1,100}?)[ \t]+(?:operates under|does business as|trades as)\b/giu,1);
scan('Company',/\b(?:paperwork|documents|records|invoices)[ \t]+(?:still[ \t]+)?(?:says?|shows?|lists?)[ \t]+([\p{L}\p{M}][\p{L}\p{M} &'’-]{1,100}?)(?=[,.!?;\n]|$)/giu,1);
scan('Name',new RegExp("\\b(?:don't tell|tell|ask|contact|until|with|from)[ \\t]+("+personWord+")(?=[ \\t]+(?:to|approves|confirms|reached out|responds|replies|is out of office)\\b)","giu"),1);
scan('Name',new RegExp("\\b("+personWord+")[ \\t]+(?:initially thought|approves|is out of office|reached out)[ \\t]+","giu"),1);
scan('Email',/[\p{L}\p{N}._%+-]+[ \t]*\[[ \t]*at[ \t]*\][ \t]*[\p{L}\p{N}-]+(?:[ \t]*\[[ \t]*dot[ \t]*\][ \t]*[\p{L}\p{N}-]+)+/giu);
scan('Address',/\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[- ](?:one|two|three|four|five|six|seven|eight|nine))?[ \t]+(?:[\p{L}.'’-]+[ \t]+){1,5}(?:street|road|avenue|lane|drive|boulevard|st|rd|ave)\b/giu);
scan('Location',/\b(?:street|road|avenue|lane|drive|boulevard|facility|plant|office|warehouse)[ \t]+in[ \t]+([\p{L}][\p{L}'’-]*(?:[ \t]+[\p{L}][\p{L}'’-]*){0,3}?)(?=[,.;!\n]|$)/giu,1);
scan('ID',/\b(?:attachment|filename|file name)[ \t]*:[ \t]*([^\n;<>]+?\.(?:xlsx?|docx?|pdf|csv|txt|png|jpe?g|zip))\b/giu,1);
scan('Link',/\b[A-Za-z]:\\[^\n;<>]+/g);
scan('Financial',/[$€£]\s*\d+(?:,\d{3})*(?:\.\d{1,2})?/g);


// Names in a roster introduced after the list, or in a closing signature.
for(const m of s.matchAll(/(?:^|\n)((?:[ \t]*[\p{L}\p{M}][\p{L}\p{M}.'’ -]{0,79}\n){2,30})[ \t]*\n?[ \t]*(?:those|these|they)[ \t]+(?:are|were)[ \t]+the[ \t]+(?:folks|people|contacts|users|participants)[ \t]+involved\b/giu)){
 const start=m.index+m[0].indexOf(m[1]);
 for(const line of m[1].matchAll(/^[ \t]*([\p{L}\p{M}.'’ -]+?)[ \t]*$/gmu)){
  const v=line[1].trim();if(!v||ordinary.test(v))continue;
  const a=start+line.index+line[0].indexOf(v);add(a,a+v.length,'Name');phrases.add(v.toLowerCase());
  for(const w of v.split(/[^\p{L}\p{M}]+/u))if(w.length>=2&&!/^(de|del|la|le|van|von|da|do)$/i.test(w)&&!ordinary.test(w))aliases.add(fold(w));
  const initial=v.match(/^((?:\p{L}\.){1,4})/u);if(initial)aliases.add(fold(initial[1].replace(/\./g,'')));
 }
}
scan('Name',/(?:^|\n)[ \t]*(?:regards|kind regards|best regards|thanks|thank you|sincerely)[,!.]?[ \t]*\n[ \t]*\n?[ \t]*([\p{L}\p{M}][\p{L}\p{M}.'’ -]{0,79})(?=\n|$)/giu,1);
scan('Company',/\b(?:she[’']s|he[’']s|they[’']re|she is|he is|they are)[ \t]+with[ \t]+([\p{L}\p{M}][\p{L}\p{M} &'’-]{1,100}?)(?=[,.;!\n]|$)/giu,1);
scan('Company',/\b(?:formerly known as|previously known as|sister company is|parent company is|also known as|doing business as)[ \t]+([\p{L}\p{M}][\p{L}\p{M} &'’-]{1,100}?)(?=[ \t]+(?:but|and|although|which|where)\b|[,.!;\n]|$)/giu,1);
for(const m of s.matchAll(/(?:^|\n)[ \t]*([\p{L}\p{M}.'’ -]+(?:[ \t]*,[ \t]*[\p{L}\p{M}.'’ -]+){1,5}[ \t]+and[ \t]+[\p{L}\p{M}.'’ -]+?)[ \t]+(?:are all|are)[ \t]+the[ \t]+same[ \t]+(?:customer|company|client)\b/giu)){
 const offset=m.index+m[0].indexOf(m[1]);for(const p of m[1].matchAll(/[^,]+?(?=[ \t]+and[ \t]+|,|$)/gi)){const v=p[0].replace(/^[ \t]*and[ \t]+/i,'').trim();if(!v)continue;const a=offset+p.index+p[0].indexOf(v);add(a,a+v.length,'Company');phrases.add(v.toLowerCase());}
}
scan('Email',/[\p{L}\p{N}._%+-]+\([\p{L}\p{N}._%+-]+\)@[\w-]+(?:\.[\w-]+)+/giu);
scan('Email',/[\p{L}\p{N}._%+-]+(?:[ \t]+dot[ \t]+[\p{L}\p{N}._%+-]+)*[ \t]+at[ \t]+[\p{L}\p{N}-]+(?:[ \t]+dot[ \t]+[\p{L}\p{N}-]+)+/giu);
scan('Phone',/\((?:zero|oh|one|two|three|four|five|six|seven|eight|nine)(?:[ \t]+(?:zero|oh|one|two|three|four|five|six|seven|eight|nine)){2}\)[ \t]*\d{3}[-. ]?\d{4}\b/gi);
scan('Address',/(?:^|\n)[ \t]*(?:suite|unit|apt|apartment|floor)[ \t]+(?:\d+[a-z]?|(?:one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|and|[- ]){1,40})[ \t]*(?=\n|$)/gi);
scan('Location',/(?:^|\n)[ \t]*([\p{L}][\p{L} .'-]{1,50},[ \t]*[\p{L}][\p{L} .'-]{1,50})(?=\n[ \t]*\d{5}(?:-\d{4})?\b)/giu,1);
scan('Location',/\b(?:location|facility|office|plant|site)[ \t]+is[ \t]+(?:just[ \t]+)?(?:outside|near|in|at)[ \t]+([\p{L}][\p{L} '-]{1,50}?)(?=[,.!;\n]|$)/giu,1);
scan('Financial',/\b(?:USD|EUR|GBP|CAD|AUD)[ \t]+\d+(?:,\d{3})*(?:\.\d{1,2})?/gi);
scan('Financial',/\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million)(?:[ -]+(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|and)){0,12}[ \t]+(?:dollars|euros|pounds)\b/gi);
scan('ID',/\b(?:file attached|attached file|attachment|filename|file name)[ \t]*:[ \t]*([^\n;<>]+?\.(?:xlsx?|docx?|pdf|csv|txt|png|jpe?g|zip))\b/giu,1);
scan('Secret',/\b(?:database|user[ \t]+id|uid|server|data source|initial catalog|pwd)[ \t]*=[ \t]*([^;\n]+)/gi,1);


// Short unlabeled identity blocks in a nearby organizational context.
for(const m of s.matchAll(/(?:^|\n)[ \t]*\n((?:[ \t]*[\p{L}\p{M}][\p{L}\p{M}.'’&= -]{0,75}\n){3,25})(?=[ \t]*\n|$)/giu)){
 const v=m[1], offset=m.index+m[0].indexOf(v);
 const nearby=s.slice(Math.max(0,offset-450),Math.min(s.length,offset+v.length+200));
 if(!/\b(?:company|organization|customer|folks|people|participants|meeting|call|involved|names)\b/i.test(nearby))continue;
 const lines=[...v.matchAll(/^[ \t]*(\S[^\n]*?)[ \t]*$/gm)];
 if(lines.some(l=>l[1].trim().split(/\s+/).length>6||/^(?:technical|affected|internal|customer|server|operations|inventory|shipping|forwarded|end)\b/i.test(l[1])))continue;
 for(const line of lines){
  const value=line[1].trim(),a=offset+line.index+line[0].indexOf(value);
  add(a,a+value.length,'Name');phrases.add(value.toLowerCase());
  for(const w of value.split(/[^\p{L}\p{M}]+/u))if(w.length>=2&&!ordinary.test(w)&&!/^(the|dr|de|del|la|le|van|von|da|do|and|or|shop)$/i.test(w))aliases.add(fold(w));
  const initial=value.match(/^((?:\p{L}\.){1,4})/u);if(initial)aliases.add(fold(initial[1].replace(/\./g,'')));
 }
}
scan('Company',/\b(?:they[’']re all|they are all|we[’']re all|we are all)[ \t]+with[ \t]+([\p{L}\p{M}][\p{L}\p{M} &'’-]{1,100}?)(?=[,.!;\n]|$)/giu,1);
scan('Company',/\b(?:invoices come through as|website still says|company involved is|legal name is|registered as)[ \t]+([\p{L}\p{M}][\p{L}\p{M} &'’-]{1,100}?)(?=[ \t]+(?:but|which|and)\b|[,.!;\n]|$)/giu,1);
scan('Name',/\b(?:everyone calls|sometimes uses|signs (?:his|her|their) emails as)[ \t]+([\p{L}\p{M}][\p{L}\p{M}.'’-]{1,40})\b/giu,1);
scan('Name',/^[ \t]*\[\d{1,2}:\d{2}(?::\d{2})?\][ \t]*([\p{L}\p{M}\d._-]+):/gmu,1);
scan('Name',/(?:^|\n)[ \t]*best[,]?[ \t]*\n[ \t]*\n?[ \t]*([\p{L}\p{M}][\p{L}\p{M}.'’ -]{1,79})(?=\n|$)/giu,1);

scan('Email',/[\p{L}\p{N}._%+-]+(?:[ \t]+dot[ \t]+[\p{L}\p{N}._%+-]+)*[ \t]*(?:\[\s*at\s*\]|\{\s*at\s*\})[ \t]*[\p{L}\p{N}-]+(?:[ \t]*(?:\[\s*dot\s*\]|\{\s*dot\s*\})[ \t]*[\p{L}\p{N}-]+)+/giu);
scan('Email',/[\p{L}\p{N}._%+-]+(?:\([\p{L}\p{N}._%+-]+\))?[ \t]+@[ \t]*[\p{L}\p{N}-]+(?:[ \t]*\.[ \t]*[\p{L}\p{N}-]+)+/giu);
scan('Email',/[\p{L}\p{N}._+-]+%40[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/giu);
scan('Phone',/\b\d{3}\/\d{3}\/\d{4}\b/g);
scan('Phone',/\(\d{3}\)[ \t]*(?:zero|oh|one|two|three|four|five|six|seven|eight|nine)(?:[ \t,-]+(?:zero|oh|one|two|three|four|five|six|seven|eight|nine)){6}\b/gi);
scan('Location',/\b(?:located|facility is|site is)[ \t]+(?:just[ \t]+)?(?:north|south|east|west)[ \t]+of[ \t]+([\p{L}][\p{L} '-]{1,50}?)(?=[,.!;\n]|$)/giu,1);
scan('Address',/\bintersection of[ \t]+([^\n.;]+?)(?=[.!;\n]|$)/gi,1);
scan('Financial',/\b\d+(?:\.\d+)?[ \t]+(?:million|billion|thousand)[ \t]+(?:dollars|euros|pounds)\b/gi);
scan('Financial',/\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[- ](?:one|two|three|four|five|six|seven|eight|nine|hundred|thousand|million|and)){1,12}[ \t]+(?:dollars?|euros?|pounds?)\b/gi);
scan('Financial',/[€£$]\s*\d+(?:[.,]\d+)+/g);
scan('Secret',/\b(?:ClientSecret|USERPROFILE|USERNAME|USERDOMAIN|ComputerName|TENANT_ID|Cookie|service account|database name|databaseName|sessionid)[ \t]*[:=][ \t]*([^\n;]+)/gi,1);
scan('Link',/\/(?:home|Users|var|mnt|opt|srv)\/[^\n;<>]+/g);
scan('Link',/\bjdbc:[^\n]+/gi);
for(const m of s.matchAll(/(?:^|\n)[ \t]*files[ \t]*:[ \t]*\n((?:[^\n]+\.(?:xlsx?|docx?|pdf|csv|txt|png|jpe?g|zip)\s*(?:\n|$)){1,30})/gi)){
 const start=m.index+m[0].indexOf(m[1]);for(const line of m[1].matchAll(/^[^\n]+\.(?:xlsx?|docx?|pdf|csv|txt|png|jpe?g|zip)[ \t]*$/gmi))add(start+line.index,start+line.index+line[0].length,'ID');
}
scan('ID',/\b(?:work order|invoice|inv)[ \t]*[:#]?[ \t]+((?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand)(?:[- ](?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|and)){1,15})\b/gi,1);

scan('Email',/[\p{L}\p{N}._%+-]+\s*(?:\(\s*at\s*\)|&#64;|%40)\s*[\p{L}\p{N}-]+(?:\s*(?:\(\s*dot\s*\)|&#46;|%2e|\.)\s*[\p{L}\p{N}-]+)+/giu);
scan('Phone',/\b\d{3}[ \t]*[•·][ \t]*\d{3}[ \t]*[•·][ \t]*\d{4}\b/gu);
scan('Phone',/\b\d(?:[ \t]+\d){9}\b/g);
scan('Location',/\b(?:between|near)\s+([\p{L}][\p{L} '-]{1,40}?)\s+and\s+([\p{L}][\p{L} '-]{1,40}?)(?=[.!;\n]|$)/giu,1);
scan('Location',/\b(?:between|near)\s+([\p{L}][\p{L} '-]{1,40}?)\s+and\s+([\p{L}][\p{L} '-]{1,40}?)(?=[.!;\n]|$)/giu,2);
scan('Company',/\b(?:used to be called|legal entity changed to|customers know them as|subcontractor goes by)[ \t]+([\p{L}\p{N}][\p{L}\p{N} &'’.,-]{1,100}?)(?=[ \t]+(?:but|which|and)\b|[.!;\n]|$)/giu,1);
scan('Link',/\/\/[A-Za-z0-9_-]+\/[^\n;<>]+/g);
for(const m of s.matchAll(/(?:^|\n)[ \t]*(?:application attachments|attachments)[ \t]*:[ \t]*\n[ \t]*\n?((?:[^\n]+\.(?:xlsx?|docx?|pdf|csv|txt|png|jpe?g|zip)[ \t]*(?:\n|$)){1,30})/gi)){
 const a=m.index+m[0].indexOf(m[1]);for(const line of m[1].matchAll(/^[^\n]+\.(?:xlsx?|docx?|pdf|csv|txt|png|jpe?g|zip)[ \t]*$/gmi))add(a+line.index,a+line.index+line[0].length,'ID');
}

const digitWord="(?:zero|oh|one|two|three|four|five|six|seven|eight|nine)";
scan('Phone',new RegExp("\\b"+digitWord+"(?:[ ,.-]+"+digitWord+"){9}\\b","gi"));
scan('Email',/\b[\w'-]+(?:[ \t]+dot[ \t]+[\w'-]+){0,4}[ \t]+at[ \t]+[\w-]+(?:[ \t]+dot[ \t]+[\w-]+){1,4}\b/gi);
scan('Link',/\\{1,2}[\w.$-]+(?:\\[\w.$ -]+){1,12}/g);

scan('Secret',/\b(?:gh[pousr]_[a-z0-9]{20,}|github_pat_[a-z0-9_]{20,}|sk-[a-z0-9_-]{16,}|AKIA[A-Z0-9]{16}|eyJ[a-z0-9_-]+\.[a-z0-9_-]+\.[a-z0-9_-]+)\b/gi);
scan('Secret',/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g);
scan('Secret',/\b(?:password|passwd|api[ _-]?key|access[ _-]?token|authorization|secret|token)\s*[:=]\s*[^\n;,]+/gi);
scan('Link',/(?:https?:\/\/|www\.|ftp:\/\/|\\\\)[^\s<>"]+/gi);
scan('Email',/(?<![\w.+%-])[\w.+%-]+@[\w-]+(?:\.[\w-]+)+/gi);
scan('Network',/\b(?:\d{1,3}\.){3}\d{1,3}(?:\/\d+|:\d+)?\b|\b(?:[\da-f]{2}[:-]){5}[\da-f]{2}\b|(?<![\w:])(?:[a-f\d]{0,4}:){2,7}[a-f\d]{0,4}(?![\w:])|\b(?:[\w-]+\.)+(?:co|com|org|net|io|biz|edu|gov|us|uk|ca|local|internal|dev|app|tech|mil|ai|info)\b/gi);
scan('Address',/\b(?:\d{1,6}[ \t]+(?:[\w.'-]+[ \t]+){1,7}(?:road|rd|street|st|ave|avenue|lane|ln|drive|dr|boulevard|blvd|way|highway|hwy|court|ct|pkwy|parkway|circle|cir)|P\.?O\.? Box \d+)\b[^;\n|]*/gi);
scan('Location',/\b[A-Z][a-z]+(?: [A-Z][a-z]+){0,3},? [A-Z]{2} \d{5}(?:-\d{4})?\b/g);
scan('Date',/\b\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z\b/gi);
scan('Date',/\b(?:\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* \d{1,2}(?:st|nd|rd|th)?(?:,? \d{4})?|\d{1,2}:\d\d(?:[ :]\d\d)?(?: ?[ap]m)?)\b/gi);
scan('Phone',/(?:\+\d{1,3}[ .-]?)?(?:\(\d{3}\)|\b\d{3})[ .-]?\d{3}[ .-]?\d{4}\b(?: *(?:ext\.?|x) *\d+)?|\+\d(?:[ ().-]*\d){7,14}|\b\d{3}[-.]\d{4}\b/gi);
scan('ID',/\b(?:[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}|\d{3}-\d\d-\d{4})\b/gi);
scan('Company',/\b(?:company(?: name)?|organization|client|vendor|customer(?: name)?|supplier|employer|business|account name|manufacturer|bill to|ship to|site|facility|plant|location|division|department|address|city|tenant|domain|server|hostname|machine|project)\s*[:=][ \t]*([^|;\n<>]{1,120})/gi,1);
scan('Name',/\b(?:requested by|created by|assigned to|reported by|submitted by|approved by|technician|request[eo]r|contact(?: name)?|full name|name|user(?:name)?|owner|employee|caller|agent|attn|from|to|cc|rep|operator)\s*[:=][ \t]*([^|;\n<>]{1,90})/gi,1);
scan('Company',/\b(?:[A-Z][\w&'.-]*[ \t]+){0,5}[A-Z][\w&'.-]*,?[ \t]+(?:Inc|Ltd|LLC|LLP|PLC|Corp|Corporation|Company|Co|Manufacturing|Industries|Solutions|Technologies|Systems|Hospital|Enterprises|Group|Services|Fabrication|Engineering|Logistics|Products|Supply|Metals|Works|Tooling)\b\.?/g);
scan('Company',/\b(?:at|for|from|with|company|customer|client|vendor|supplier|by) +([A-Z][\w&'.-]*(?: +[A-Z][\w&'.-]*){0,4})/g,1);
scan('Name',/\b(?:Hi|Hello|Dear|Hey|Thanks|Regards|Contact|Call|Ask|Mr|Mrs|Ms|Dr|called|contact|ask|spoke to|assigned to|emailed|reported by)[,.! ]+[ \t\n]*([\p{Lu}][\p{L}'’-]+(?: +[\p{Lu}][\p{L}'’-]+){0,2})/gu,1);
scan('Name',/\b([\p{Lu}][\p{L}'’-]+) +(?:reported|said|called|asked|sent|needs|requested|confirmed|mentioned|explained|stated|emailed|from|at|noticed|is having|cannot|can't|wrote|here)\b/gu,1);
scan('Name',/^[ \t]*([\p{Lu}][\p{L}'’-]{2,})[ \t]*$/gmu,1);
scan('Name',/\b(?!(?:Job|Order|Work|Purchase|Sales|Part|Serial|Invoice|Ticket|Case|Customer|Account|Quote|Lot|Batch|Expected|Actual|Error|Tracking|Asset|Contact|Reference|Project|Material|Device|Item|Product)\b)[\p{Lu}][\p{Ll}'’-]+(?: +(?:[A-Z]\. |van |de )?[\p{Lu}][\p{Ll}'’-]+){1,3}\b/gu);
const fields=/\b(invoice|inv|work[ -]?order|w\/?o|purchase[ -]?order|p\.?\/?o\.?|sales?[ -]?order|s\/?o|ticket|case|incident|part(?:[ -]?(?:number|no))?|p\/n|pn|sku|item|serial|s\/n|sn|job|quote|order|batch|lot|tracking|shipment|rma|account|acct|customer(?:[ -]?acct)?|asset|device|model|product|contract|reference|ref|id|drawing|estimate|project|material|equipment|routing|employee|tax|cage|uei|duns|code)\b([ \t]*(?:number|num|no\.?|id|code)?[ \t]*[:=#-]?[ \t]*#?[ \t]*)([a-z0-9_]+(?:[-./_][a-z0-9_]+)*)/gi;
for(let m of s.matchAll(fields)){
let [whole,label,sep,v]=m;if(/^code$/i.test(label)&&technical.some(([a,b])=>m.index>=a&&m.index+whole.length<=b))continue;if(!/\d/.test(v)&&!/[#:=]|\w/i.test(sep)&&!/^[A-Z]{3,}$/.test(v))continue;
let k=/^inv/i.test(label)?'Invoice':/^(work|w\/?o)/i.test(label)?'WO':/^(purchase|p\.?\/?o)/i.test(label)?'PO':/^(sale|s\/?o)/i.test(label)?'SO':/^(part|p\/?n|sku|item)/i.test(label)?'Part':'ID';
const widths={WO:5,PO:6,SO:5,Invoice:9,Part:7,ID:5};
let mask='X'.repeat(widths[k]);
const short=/^(?:w\/?o|p\.?\/?o\.?|s\/?o)$/i.test(label);
if(short&&['WO','PO','SO'].includes(k)){
 add(m.index,m.index+whole.length,k,k+mask);
}else if(/^ticket$/i.test(label)&&/\d/.test(v)){
 add(m.index,m.index+whole.length,k,label+mask);
}else{
 const prefix=({WO:/^WO[-./_]/i,PO:/^PO[-./_]/i,SO:/^SO[-./_]/i})[k];
 if(prefix&&prefix.test(v))mask=k+mask;
 const start=m.index+whole.length-v.length;
 const hash=sep.lastIndexOf('#');
 add(hash>=0?m.index+label.length+hash:start,start+v.length,k,mask);
}}
// Compact, spaced, punctuated and mixed-case order abbreviations.
for(const m of s.matchAll(/\b(w[ ./]?o\.?|p[ ./]?o\.?|s[ ./]?o\.?)[ \t]*(?:[:=#/\-_][ \t]*){0,3}([a-z0-9_]+(?:[-./_][a-z0-9_]+)*)/gi)){
 const [whole,label,v]=m;
 if(!/\d/.test(v))continue;
 const kind=label.replace(/[ ./]/g,'').toUpperCase();
 add(m.index,m.index+whole.length,kind,kind+'X'.repeat(kind==='PO'?6:5));
}
for(const m of s.matchAll(/\b(ticket|case|order|purchaseorder|salesorder|inv|invoice|job|quote|lot|batch|serial|pn|sku|acct)(\d[\w-]*)\b/gi)){
 const label=m[1],kind=/^inv/i.test(label)?'Invoice':/^purchaseorder$/i.test(label)?'PO':/^salesorder$/i.test(label)?'SO':/^(pn|sku)$/i.test(label)?'Part':'ID';
 add(m.index,m.index+m[0].length,kind,label+'X'.repeat(kind==='Invoice'?9:kind==='Part'?7:kind==='PO'?6:5));
}
scan('ID',/\b(?:WO|PO|SO|INV|PN|SKU|INC|TKT|REQ|RMA)[-#]?\d[\w-]*/gi);
scan('ID',/(?:#|@)[\w.-]*\w|\b[\w]+(?:[./-][\w]+)+\b(?<!\.)/g,0,true);
if(strict)scan('ID',/\p{Nd}+/gu,0,true);
if(strict)scan('ID',/\b(?:\w*\d\w*|[A-Z]{2,}|[A-Z][a-z]+[A-Z]\w*|\w+_\w+)\b/g,0,true);
scan('ID',/\b(?:[a-z0-9_-]+\\[a-z0-9_.-]+|[\w.-]+\.(?:pdf|xlsx?|docx?|csv|png|jpe?g|zip|txt))\b/gi);
for(const phrase of phrases){if(ordinary.test(phrase))continue;const lower=s.toLowerCase();let i=lower.indexOf(phrase);while(i>=0){const end=i+phrase.length;if(!/[\p{L}\p{N}_]/u.test(i?lower[i-1]:'')&&!/[\p{L}\p{N}_]/u.test(lower[end]||''))add(i,end,'Alias');i=lower.indexOf(phrase,end)}}
// Compact spellings of detected multiword company aliases.
for(const phrase of phrases){if(!/^[\p{L}]+(?: [\p{L}]+){1,5}$/u.test(phrase))continue;const compact=phrase.replace(/ /g,'');if(compact.length<5)continue;for(const m of s.matchAll(/[\p{L}]+/gu))if(m[0].toLowerCase()===compact)add(m.index,m.index+m[0].length,'Alias')}
for(let m of s.matchAll(/[\p{L}\p{M}]+/gu))if(aliases.has(fold(m[0]))&&!ordinary.test(m[0]))add(m.index,m.index+m[0].length,'Alias');

// Field-aware masking. Managed spans are excluded from the general prose rules.
const managed=[],structured=[];
const keyOf=k=>k.toLowerCase().replace(/[^a-z0-9]/g,'');
const diagnosticValue=(key,val)=>{
 const k=keyOf(key);
 if(k==='status')return /^(?:failed|success|succeeded|pending|completed|error|ok|running|stopped|open|closed)$/i.test(val);
 if(k==='action')return /^(?:allocate|read|write|update|delete|create|retry|login|logout|print|close|open)$/i.test(val);
 if(/^(?:windowsversion|pythonversion|applicationversion|version)$/.test(k))return /^(?:v?\d+(?:\.\d+){0,5}(?:-[\w.-]+)?(?:\+[\w.-]+)?|\d{2}H[12])$/i.test(val);
 if(/^(?:code|errorcode|sqlerror)$/.test(k))return /^(?:-?\d{1,8}|0x[\da-f]+|E_[A-Z0-9_]+|SQLITE_[A-Z0-9_]+)$/i.test(val);
 return /^(?:httpstatus|requestedquantity|availablequantity|quantity|durationms|processingtime|retrycount|cpuusage|duration|retries|available|requested)$/.test(k)&&/^-?\d+(?:\.\d+)?(?:%|ms)?$/i.test(val);
};
// Index state exists only for the duration of one sanitization. Each type has its own sequence.
const indexKey=value=>String(value).normalize('NFKC').trim().replace(/\s+/gu,' ').toLowerCase();
function indexedToken(kind,value){
 let key=indexKey(value);
 if(kind==='Phone'&&/^[+\d\s()./•·-]+$/.test(key))key=key.replace(/\D/g,'');
 const prefix={WO:/^(?:work[ -]?order|w[ ./]?o\.?)\s*[:=#./_-]*\s*/i,PO:/^(?:purchase[ -]?order|p[ ./]?o\.?)\s*[:=#./_-]*\s*/i,SO:/^(?:sales?[ -]?order|s[ ./]?o\.?)\s*[:=#./_-]*\s*/i,Invoice:/^(?:invoice|inv)\s*[:=#./_-]*\s*/i,Part:/^(?:part(?:[ -]?number)?|p\/?n|sku|item)\s*[:=#./_-]*\s*/i,Ticket:/^ticket\s*[:=#./_-]*\s*/i}[kind];
 if(prefix&&/\d/.test(key)){const m=key.match(prefix);if(m&&(m[0].match(/[\s:=#./_-]$/)||/^\d/.test(key.slice(m[0].length))))key=key.slice(m[0].length);}
 if(['WO','PO','SO','Invoice','Part','Ticket','ID'].includes(kind))key=key.replace(/^#\s*/,'');
 // Secret values retain case rather than being folded.
 if(kind==='Secret')key=String(value).trim();
 let values=indexState.get(kind);
 if(!values){values=new Map();indexState.set(kind,values)}
 if(!values.has(key))values.set(key,values.size+1);
 return '['+kind+' '+values.get(key)+']';
}
function structuredKind(key){
 const k=keyOf(key);
 if(/^(?:wo|workorder(?:id|number)?)$/.test(k))return 'WO';
 if(/^(?:po|purchaseorder(?:id|number)?)$/.test(k))return 'PO';
 if(/^(?:so|salesorder(?:id|number)?)$/.test(k))return 'SO';
 if(/(?:price|cost|amount|total)/.test(k))return 'Financial';
 if(/invoice/.test(k))return 'Invoice';
 if(/^(?:ticket|ticketid|ticketnumber)$/.test(k))return 'Ticket';
 if(/^(?:part|partnumber|partid|sku|pn|item|itemnumber)$/.test(k))return 'Part';
 if(/(?:email)/.test(k))return 'Email';
 if(/(?:phone|telephone|mobile|fax)/.test(k))return 'Phone';
 if(/^(?:firstname|lastname|fullname|contactname|name|contact|user|username|employee|caller|owner)$/.test(k))return 'Name';
 if(/^(?:customername|organization|company(?:name)?|customer|vendor(?:name)?|supplier(?:name)?|client(?:name)?)$/.test(k))return 'Company';
 if(/(?:password|passwd|secret|token|apikey|authorization|cookie)/.test(k))return 'Secret';
 if(/(?:address)/.test(k))return 'Address';
 if(/(?:date|timestamp)/.test(k))return 'Date';
 if(/(?:location|city|site|facility)/.test(k))return 'Location';
 if(/(?:url|link|path)/.test(k))return 'Link';
 if(/(?:ipaddress|hostname|domain|macaddress)/.test(k))return 'Network';
 return 'ID';
}
const customValues=norm(custom).split('\n').map(v=>v.trim().toLowerCase()).filter(Boolean);
function structuredField(key,value,a,b,format){
 let decoded=value;
 if(format==='json'&&value[0]==='"'){try{decoded=JSON.parse(value)}catch{return}}
 else if(value[0]==='"'||value[0]==="'")decoded=value.slice(1,-1);
 const customMatch=customValues.some(v=>String(decoded).toLowerCase().includes(v));
 if(diagnosticValue(key,String(decoded))&&!customMatch)return;
 if(keyOf(key)==='errormessage'&&!customMatch){
  if(indexMode){
   const masked=scrub110(String(decoded),custom,strict)[0];
   if(masked!==decoded)structured.push({a,b,k:'ID',replacement:format==='json'?JSON.stringify(masked):masked,indexed:()=>{const [cleaned]=scrub110(String(decoded),custom,strict,true,indexState);return format==='json'?JSON.stringify(cleaned):format==='log'&&/^["']/.test(value)?value[0]+cleaned+value[0]:cleaned;}});
   return;
  }
  const cleaned=scrub110(String(decoded),custom,strict)[0];
  if(cleaned!==decoded)structured.push({a,b,k:'ID',replacement:format==='json'?JSON.stringify(cleaned):cleaned});
  return;
 }
 const k=keyOf(key);
 let mask=/^(?:wo|workorder(?:id|number)?)$/.test(k)?'WOXXXXX':/^(?:po|purchaseorder(?:id|number)?)$/.test(k)?'POXXXXXX':/^(?:so|salesorder(?:id|number)?)$/.test(k)?'SOXXXXX':/invoice|unitprice|unitcost/.test(k)?'XXXXXXXXX':/email|firstname|lastname|fullname|contactname/.test(k)?'XXXXXX':/customername|organization|company/.test(k)?'XXXXXXX':'XXXXX';
 if(format==='json')mask=JSON.stringify(mask);else if(format==='log'&&/^["']/.test(value))mask=value[0]+mask+value[0];
 structured.push({a,b,k:'ID',replacement:mask,indexKind:customMatch?'Custom':structuredKind(key),indexed:()=>{const token=indexedToken(customMatch?'Custom':structuredKind(key),decoded);return format==='json'?JSON.stringify(token):format==='log'&&/^["']/.test(value)?value[0]+token+value[0]:token;}});
}
for(const m of s.matchAll(/^[ \t]*"([A-Za-z_][A-Za-z0-9_.-]*)"[ \t]*:[ \t]*("(?:\\.|[^"\\\n])*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null)[ \t]*,?[ \t]*$/gm)){
 const a=m.index+m[0].indexOf(m[2],m[0].indexOf(':')+1);
 managed.push([m.index,m.index+m[0].length]);structuredField(m[1],m[2],a,a+m[2].length,'json');
}
for(const m of s.matchAll(/^[ \t]*"[A-Za-z_][\w.-]*"[ \t]*:[ \t]*[\[{][ \t]*$/gm))managed.push([m.index,m.index+m[0].length]);
for(const m of s.matchAll(/<([A-Za-z_][\w.-]*)>([^<>\n]*)<\/\1>/g)){
 const a=m.index+m[0].indexOf('>')+1;managed.push([m.index,m.index+m[0].length]);structuredField(m[1],m[2],a,a+m[2].length,'xml');
}
for(const m of s.matchAll(/^[ \t]*(?:\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z[ \t]+)?(?:INFO|WARN|ERROR|DEBUG|TRACE|FATAL)[ \t]+[^\n]+/gm)){
 const line=m[0];for(const p of line.matchAll(/\b([A-Za-z_][\w.-]*)=("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^\s;,]+)/g)){
  const a=m.index+p.index+p[0].indexOf('=')+1,b=a+p[2].length;managed.push([m.index+p.index,b]);structuredField(p[1],p[2],a,b,'log');
 }
}
const lines=[...s.matchAll(/^[^\n]+/gm)];
for(let i=0;i<lines.length;i++){
 const h=lines[i],sep=h[0].includes('|')?'|':h[0].includes(',')?',':null;if(!sep)continue;
 const keys=h[0].split(sep).map(x=>x.trim());
 if(keys.length<3||!keys.some(x=>/^(?:WO|PO|SO|customer(?: name| id)?|work order)$/i.test(x))||!keys.some(x=>/^(?:quantity|unit cost|unit price)$/i.test(x)))continue;
 managed.push([h.index,h.index+h[0].length]);
 for(let j=i+1;j<lines.length;j++){
  const l=lines[j];if(s.slice(lines[j-1].index+lines[j-1][0].length,l.index)!=='\n')break;
  const vals=l[0].split(sep);if(vals.length!==keys.length)break;
  managed.push([l.index,l.index+l[0].length]);let offset=l.index;
  for(let k=0;k<vals.length;k++){const v=vals[k].trim();if(v){const a=offset+vals[k].indexOf(v);structuredField(keys[k],v,a,a+v.length,'table');}offset+=vals[k].length+1;}i=j;
 }
}
// Remove generic matches within recognized field spans. Custom value matches are handled above.
for(let i=hits.length-1;i>=0;i--)if(managed.some(([a,b])=>hits[i].a<b&&hits[i].b>a))hits.splice(i,1);
hits.push(...structured);

hits.sort((x,y)=>x.a-y.a||y.b-x.b);
let ranges=[];
for(let h of hits){let last=ranges.at(-1);if(last&&h.a<last.b){last.b=Math.max(last.b,h.b);last.members.push(h)}else ranges.push({...h,members:[h]})}
let pos=0,out='',summary={};
const widths={Financial:9,Company:7,Email:6,Name:6,Alias:4,Location:7,Address:9,Date:6,Network:9,Secret:9,Link:9,Custom:7,WO:5,PO:6,SO:5,Invoice:9,Part:7,ID:5};
const identityTypes=new Map(),resolvedIdentityTypes=new Map();
if(indexMode)for(const h of hits){
 if(h.k!=='Name'&&h.k!=='Company')continue;
 const value=s.slice(h.a,h.b);
 for(const candidate of [value,...value.split(/[^\p{L}\p{M}]+/u)]){
  if(!candidate)continue;
  const key=indexKey(candidate),types=identityTypes.get(key)||new Set();
  types.add(h.k);identityTypes.set(key,types);
 }
}
function indexKind(k,raw,members,a,b){
 const full=members.filter(h=>h.a===a&&h.b===b);
 const has=type=>full.some(h=>h.k===type);
 if(members.some(h=>h.k==='Custom'))return 'Custom';
 // An exact specific identifier takes priority over generic overlapping detections.
 for(const type of ['Secret','Email','Phone','WO','PO','SO','Invoice','Part','Link','Network','Address','Financial','Date','Location'])if(has(type))return type;
 if(has('Name')&&has('Company')){
  return /(?:\b(?:llc|llp|inc|corp|ltd|plc|company|corporation)\.?$)/i.test(raw)||/\b(?:company|customer|organization|vendor|supplier|client)(?: name)?\s*[:=]\s*$/i.test(s.slice(Math.max(0,a-80),a))?'Company':'Name';
 }
 if(has('Name'))return 'Name';
 if(has('Company'))return 'Company';
 if(k==='Alias'||has('Alias')){
  const types=resolvedIdentityTypes.get(indexKey(raw))||identityTypes.get(indexKey(raw));
  if(types?.size===1)return [...types][0];
  return 'Alias';
 }
 if(k==='ID'&&(/^ticket(?:\s*[:#=-]*\s*)\d/i.test(raw)||/\bticket\s*[:#=-]*\s*$/i.test(s.slice(Math.max(0,a-30),a))))return 'Ticket';
 return k;
}
// Resolve direct mentions before rendering, so a repeated alias uses the same type
// even if an older, weaker rule also classified its first occurrence as a company.
if(indexMode)for(const {a,b,k,members} of ranges){
 const raw=s.slice(a,b),kind=indexKind(k,raw,members,a,b);
 if(!['Name','Company'].includes(kind)||!members.some(h=>h.a===a&&h.b===b&&h.k===kind))continue;
 const key=indexKey(raw),types=resolvedIdentityTypes.get(key)||new Set();
 types.add(kind);resolvedIdentityTypes.set(key,types);
}
for(let {a,b,k,members} of ranges){
 const raw=s.slice(a,b);
 const exact=members.find(h=>h.a===a&&h.b===b&&h.replacement!==null);
 const hasCustom=members.some(h=>h.k==='Custom');
 let replacement;
 if(exact&&!hasCustom){k=exact.k;replacement=exact.replacement}
 else if(k==='Name'&&!/\s/u.test(raw)){replacement='XXXX'}
 else replacement='X'.repeat(widths[k]||7);
 if(indexMode){
  if(exact?.indexed){ replacement=exact.indexed();k=exact.indexKind||'ID'; }
  else { k=indexKind(k,raw,members,a,b);replacement=indexedToken(k,raw); }
 }
 summary[k]=(summary[k]||0)+1;
 out+=s.slice(pos,a)+replacement;pos=b;
}
return [out+s.slice(pos),ranges.length,summary]}

if(typeof module !== 'undefined') module.exports={scrub110};
