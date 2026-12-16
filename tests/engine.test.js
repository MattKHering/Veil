const assert = require('node:assert/strict');
const {scrub} = require('../engine.js');
const output=(s,terms='',strict=true)=>scrub(s,terms,strict)[0];
for(const [input,want] of [
 ['wo 1111','WOXXXXX'],['WO-9135','WOXXXXX'],['Work order 123456','Work order XXXXX'],
 ['WO #123','WOXXXXX'],['WO: AB-123','WOXXXXX'],['PO-12345','POXXXXXX'],['sales order SO-5841','sales order SOXXXXX'],['ticket 1234','ticketXXXXX'],['Phone: +1 (202) 555-0147','Phone: +X (XXX) XXX-XXXX']
]) assert.equal(output(input),want);
const sample='maya chen at northwind fabrication llc reported that the shipping screen prints two packing slips when she closes work order 9135. It happened on purchase order 71025 and sales order 5841, both for part number AX-420B. The quantities on invoice 80012 are correct. maya can reproduce the issue at the copper bay plant, but only when she selects Print and close. Please send an update to maya@example.com or call (202) 555-0147 and reference ticket 004829.';
const redacted=output(sample);
for(const v of ['maya','chen','northwind','copper bay','9135','71025','5841','AX-420B','80012','example.com','555-0147','004829']) assert.ok(!redacted.toLowerCase().includes(v.toLowerCase()),v);
assert.ok(redacted.includes('the shipping screen prints two packing slips'));
assert.ok(!output('Project alias: fuzzy badger','fuzzy badger').includes('fuzzy badger'));
assert.ok(!output('password: pretend123').includes('pretend123'));
assert.equal(output('retry 3 times','',false),'retry 3 times');
assert.ok(!output('email maya@example.com','',false).includes('maya@example.com'));
assert.ok(!output('name: name').endsWith(': name'));
assert.equal(output('The print queue is stuck.'),'The print queue is stuck.');
assert.deepEqual(scrub('',''),['',0,{}]);
const originalTicket = `Ticket #004829 | Customer: Northwind Fabrication LLC
Contact: Maya Chen <maya@example.com>

Maya reported that the packing slip prints twice when closing WO-9135. The issue affects part number AX-420B on PO #71025 and sales order SO-5841.

Invoice: INV-80012
Please check the print queue and call (202) 555-0147.`;
const expectedTicket = `TicketXXXXX | Customer: XXXXXXX
Contact: XXXXXX <XXXXXX>

XXXX reported that the packing slip prints twice when closing WOXXXXX. The issue affects part number XXXXXXX on POXXXXXX and sales order SOXXXXX.

Invoice: XXXXXXXXX
Please check the print queue and call (XXX) XXX-XXXX.`;
assert.equal(output(originalTicket), expectedTicket);
const informalTicket="case 009284\n\ngot a call from mike at ridgeway metal finishing this morning. They are having issues closing out jobs again.\n\nMike said wo12345 won't close but WO-12346 closed fine yesterday. Also having the same issue on w/o #12347 and work order:12348.\n\ncust PO88291 shows up correctly but po #88292 is missing from the shipping page. Sarah mentioned that P.O. 88293 might also be affected.\n\npart# ABC-992-B\npn 77821\nPart Number: steel_bracket_001\n\nsales order 77192\nSO77193\ns/o-77194\n\nThey already billed inv8821 and invoice #8822 but haven't received payment.\n\nmike's email is mike.thompson@example.com. He said to call him at 9065550148 or try sarah at 906-555-0192.\n\nThis is happening at their lakeview plant. According to sarah johnson, it only happens when using workstation FINISHING-PC07. The other computer at the front desk works fine.\n\nShe sent over a screenshot called ridgeway_shipping_error.png and mentioned that their server is RIDGEWAY-SRV01 (10.20.5.18).\n\ni had her clear cache and relog but still getting the same result. no actual error message, the button just spins indefinitely.\n\nOrder #44821 has the same issue but order44822 doesn't.\n\nCustomer acct: RMF001\nJob No. 77281\nserial# SN-ABC-88291\nlot 882-11\nquote Q77891\n\nmike wants an update before tomorrow afternoon. He said we can also contact accounting@example.com if we can't reach him.\n\nNot sure if this is permissions related or something with the latest update. Customer says everything worked fine last week.";
const informalResult=output(informalTicket);
for(const term of ['mike','ridgeway','sarah','johnson','lakeview','12345','12346','12347','12348','88291','88292','88293','77192','77193','77194','8821','8822','example.com','9065550148','906-555-0192','FINISHING-PC07','10.20.5.18','RMF001','77281','44821','44822','Q77891','steel_bracket_001','ABC-992-B','882-11']) assert.ok(!informalResult.toLowerCase().includes(term.toLowerCase()),term);
for(const [input,want] of [['wo12345','WOXXXXX'],['PO88291','POXXXXXX'],['P.O. 88293','POXXXXXX'],['SO77193','SOXXXXX'],['Job No. 77281','Job No. XXXXX'],['invoice #8822','invoice XXXXXXXXX'],['He said the button spins.','He said the button spins.'],['She sent a screenshot.','She sent a screenshot.'],['email mike@example.com.','email XXXXXX.'],['According to sarah johnson, it only happens','According to XXXXXX, it only happens']]) assert.equal(output(input),want);
assert.ok(informalResult.includes('the button just spins indefinitely'));
assert.ok(informalResult.includes('this morning.'));
assert.ok(informalResult.includes('He said to call him'));
const hardTicket="0093842 - shipping issue again\n\njake over at blue river says they're still having problems with labels. apparently emily noticed it yesterday but didn't have time to put a ticket in.\n\nblue river aerospace & tooling is the customer, sometimes referred to internally as BRAT or just blue river.\n\njake's last name is o'brien. emily goes by em, and their shipping manager is de la cruz.\n\naffected orders:\nwo00982\nw.o. 00983\nW/O:00984\nworkorder00985\nWO_00986\nwo # AB9921\npurchaseorder77182\np/o88219\nPO.AB-882\nS.O.99182\nsalesorder 77182\ninv#8892A\ninvoice2026-0192\npartnumber BR-4492 Rev B\n\nem sent me the following:\n\n\"hey, i tried it on the computer next to rick's desk and it worked fine. mine still won't print. jake thinks it's the same issue we had in october.\"\n\ntheir main office is on 4827 west cedar ave, green bay wi 54303. the issue is happening at building 4, not the main location.\n\nreach jake at nine zero six, five five five, zero one four eight. otherwise his direct line is 906.555.0149.\n\nemail is jake dot obrien at example dot com or emily@example.com.\n\ncustomer account BRAT-00192\ncage code 7AB92\nemployee badge 009182\nmachine serial 8FJ29471\ntracking number 1Z999AA10123456784\n\nserver information:\nbrat-production.local\n10.48.2.91:8080\nBRAT\\jobrien\n\\\\brat-files\\shipping\\labels\n\nem attached a file named december_blue_river_shipments.xlsx.\n\nthe printer displays error 0x0000011b. restarted the spooler twice and waited 30 seconds between attempts. they're running windows 11 with version 24H2 installed.\n\nrick tried printing 15 labels, but only 12 came out. the remaining 3 jobs disappeared from the queue.\n\ndon't close this until em confirms it's working. jake wants us to check with accounting before changing anything because they're concerned about duplicate billing.";
const hardResult=output(hardTicket);
for(const term of ['blue river','emily','rick','o\'brien','de la cruz','nine zero six','example dot com','brat-files','jobrien']) assert.ok(!hardResult.toLowerCase().includes(term),term);
for(const term of ['0x0000011b','30 seconds','windows 11','version 24H2','15 labels','12 came out','3 jobs']) assert.ok(hardResult.includes(term),term);
console.log('All Veil regression checks passed.');
