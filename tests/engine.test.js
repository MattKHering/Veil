const assert = require('node:assert/strict');
const {scrub} = require('../engine.js');
const output=(s,terms='',strict=true)=>scrub(s,terms,strict)[0];
for(const [input,want] of [
 ['wo 1111','[WO xxxx]'],['WO-9135','[WO xxxx]'],['Work order 123456','[WO xxxxxx]'],
 ['WO #123','[WO xxx]'],['WO: AB-123','[WO xx-xxx]']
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
console.log('All Veil regression checks passed.');
