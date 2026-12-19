import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
const script = readFileSync(new URL('../public/scripts/favorites.js', import.meta.url), 'utf8');
function load(store, storedError = false) {
  const handlers = {};
  const button = slug => ({ dataset: { favorite: slug, toolTitle: slug }, attributes: {}, setAttribute(key,value){this.attributes[key]=value}, getAttribute(key){return this.attributes[key]}, querySelector(){return this.star ??= {}}, addEventListener(key, handler){this[key]=handler} });
  const buttons = [button('xml-beautifier'), button('sql-formatter')];
  const cards = buttons.map(button => ({ dataset: {toolCard:button.dataset.favorite}, hidden:true }));
  const empty = { hidden:false }, status = { textContent:'' };
  const context = vm.createContext({
    document: { documentElement: { lang:'tr' }, querySelectorAll(selector){return selector === '[data-favorite]' ? buttons : selector.includes('data-tool-card') ? cards : [empty]}, getElementById(){return status} },
    localStorage: { getItem(key){return store.get(key) ?? null}, setItem(key,value){if(storedError)throw new Error('blocked');store.set(key,value)} },
    MutationObserver: class { observe(){} }, window:{addEventListener(key,handler){handlers[key]=handler}},
  });
  vm.runInContext(script, context); return { buttons,cards,empty,status,handlers };
}
test('favorites persist, remove and synchronize across tabs without storing inputs', () => {
  const store = new Map(); let view = load(store);
  assert.equal(view.empty.hidden, false);
  view.buttons[0].click();
  view = load(store);
  assert.equal(view.buttons[0].attributes['aria-pressed'], 'true');
  assert.equal(view.cards[0].hidden, false); assert.equal(view.cards[1].hidden, true);
  store.set('portfolio-favorite-tools', '["sql-formatter"]');
  view.handlers.storage({ key:'portfolio-favorite-tools' });
  assert.equal(view.cards[0].hidden, true); assert.equal(view.cards[1].hidden, false);
  view.buttons[1].click(); assert.equal(view.empty.hidden, false);
  assert.deepEqual([...store.keys()], ['portfolio-favorite-tools']);
});
test('malformed storage is ignored and blocked persistence has a clear message', () => {
  const view = load(new Map([['portfolio-favorite-tools','not json']]),true);
  view.buttons[0].click(); assert.equal(view.cards[0].hidden,false); assert(view.status.textContent);
  view.buttons[1].click(); assert.equal(view.cards[0].hidden,false); assert.equal(view.cards[1].hidden,false);
});
