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
console.log('All Veil regression checks passed.');
