import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
const script = readFileSync(new URL('../public/scripts/tools-menu.js', import.meta.url), 'utf8');
function load() {
  const events = {}, keys = {}, panel = { hidden:true }, attributes = {};
  const trigger = { addEventListener(name,fn){keys[name]=fn}, setAttribute(name,value){attributes[name]=value}, focus(){this.focused=true} };
  const dropdown = {dataset:{},querySelector(s){return s==='.tools-trigger'?trigger:panel},contains(target){return target===trigger || target===panel},addEventListener(name,fn){keys['dropdown-'+name]=fn}};
  const menu={addEventListener(name,fn){keys['menu-'+name]=fn}};
  vm.runInNewContext(script,{document:{querySelector(s){return s==='.tools-dropdown'?dropdown:menu},addEventListener(name,fn){events[name]=fn}}});
  return {events,keys,panel,attributes,trigger,dropdown};
}
test('tools toggle keeps panel and accessible expanded state synchronized',()=>{
  const view=load(); view.keys.click(); assert.equal(view.panel.hidden,false);assert.equal(view.attributes['aria-expanded'],'true');
  view.keys.click();assert.equal(view.panel.hidden,true);assert.equal(view.dropdown.dataset.open,'false');
});
test('touch-style focusout does not close before a link can activate',()=>{
  const view=load();view.keys.click();assert.equal(view.keys['dropdown-focusout'],undefined);
  view.events.click({target:{closest(){return {href:'/tools/xml-beautifier.html'}}}});assert.equal(view.panel.hidden,true);
});
test('Escape restores trigger focus and stops bubbling; outside focus and hamburger close',()=>{
  const view=load();view.keys.click();let stopped=false;
  view.keys['dropdown-keydown']({key:'Escape',stopPropagation(){stopped=true}});assert(stopped);assert(view.trigger.focused);assert(view.panel.hidden);
  view.keys.click();view.events.focusin({target:{}});assert(view.panel.hidden);
  view.keys.click();view.keys['menu-click']();assert(view.panel.hidden);
});
