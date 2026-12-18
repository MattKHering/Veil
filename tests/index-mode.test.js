'use strict';
const assert=require('node:assert/strict');
const engines=[require('../engine').scrub, require('../engine-110').scrub110];
const example='Matt called and asked for James, James was not available.';
const expected='[Name 1] called and asked for [Name 2], [Name 2] was not available.';
for(const scrub of engines){
 const indexed=(raw,custom='',strict=true)=>scrub(raw,custom,strict,true)[0];
 assert.equal(indexed(example),expected);
 assert.equal(indexed(example.toLowerCase()),expected);
 assert.equal(indexed(example+' Matt called and asked for Jessica, MATT was available.'),expected+' [Name 1] called and asked for [Name 3], [Name 1] was available.');
 assert.deepEqual(scrub(example,'',true,true),[expected,3,{Name:3}]);
 assert.equal(indexed('WO-1234, wo 1234, work order 1234, work order WO-1234, WO-5678; PO-1234; PO-1234'),'[WO 1], [WO 1], work order [WO 1], work order [WO 1], [WO 2]; [PO 1]; [PO 1]');
 assert.equal(indexed('Phone: (202) 555-0147; phone: 202-555-0147; phone: 202-555-0188'),'Phone: [Phone 1]; phone: [Phone 1]; phone: [Phone 2]');
 assert.equal(indexed('Email: one@example.com; ONE@example.com; two@example.com'),'Email: [Email 1]; [Email 1]; [Email 2]');
 assert.equal(indexed('Customer: Northwind Fabrication LLC\nCustomer: northwind fabrication llc\nCustomer: Moonlake LLC'),'Customer: [Company 1]\nCustomer: [Company 1]\nCustomer: [Company 2]');
 assert.equal(indexed('bluebird and bluebird and goldfinch','bluebird\ngoldfinch'),'[Custom 1] and [Custom 1] and [Custom 2]');
 assert.equal(indexed('Ticket #1234; ticket 1234; Ticket 5678'),'[Ticket 1]; [Ticket 1]; [Ticket 2]');
 assert.equal(indexed('WO-5678'),'[WO 1]'); // New run, reset index.
 assert.equal(indexed('WO-5678','',false),'[WO 1]');
 assert.equal(scrub('WO-5678','')[0],'WOXXXXX'); // Default mask format unchanged.
 assert.equal(indexed('HTTP 503 returned after 30 seconds. Windows 11.'),'HTTP 503 returned after 30 seconds. Windows 11.');
 const structured=JSON.parse(indexed('{"unused":null,\n"firstName": "Matt",\n"workOrder": 1234,\n"errorMessage": "Matt called and asked for James, James was not available.",\n"contactName": "James",\n"requestedQuantity": 25\n}'));
 assert.equal(structured.firstName,'[Name 1]');
 assert.equal(structured.contactName,'[Name 2]');
 assert.equal(structured.workOrder,'[WO 1]');
 assert.equal(structured.errorMessage,expected);
 assert.equal(structured.requestedQuantity,25);
 assert.equal(indexed('<WorkOrder>1234</WorkOrder>\nWO-1234'),'<WorkOrder>[WO 1]</WorkOrder>\n[WO 1]');
 assert.equal(indexed('INFO workOrder=1234 action=Print\nWO-1234'),'INFO workOrder=[WO 1] action=Print\n[WO 1]');
}
console.log('All index-mode checks passed (both engines).');
