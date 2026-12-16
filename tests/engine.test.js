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
console.log('All Veil regression checks passed.');
