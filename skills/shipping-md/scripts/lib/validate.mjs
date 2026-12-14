// Validate a shipment document. Zero dependencies: this mirrors schema/shipping-md.schema.json,
// and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { FORMATS } from './address.mjs';
import { isEncodable } from './code128.mjs';
import { charCount } from './text.mjs';

export const LIMITS = { text: 120, id: 24, note: 300, orders: 200, items: 24 };
export const REQUIRED = ['sender', 'orders'];
const TOP = ['$schema', 'sender', 'currency', 'service', 'parcel', 'date', 'orders', 'theme'];
const ADDRESS = ['name', 'company', 'line1', 'line2', 'city', 'region', 'postcode', 'country', 'format', 'phone', 'email'];
const ADDRESS_REQUIRED = ['name', 'line1', 'city', 'postcode', 'country'];
const ORDER = ['id', 'date', 'recipient', 'service', 'parcel', 'note', 'items'];
const ITEM = ['sku', 'name', 'qty', 'weight_g', 'value', 'hs', 'origin'];
const PARCEL = ['length_cm', 'width_cm', 'height_cm'];
const CURRENCY = /^[A-Z]{3}$/;
const HS = /^\d{4}(\.?\d{2}){0,3}$/;
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const num = (v) => typeof v === 'number' && Number.isFinite(v);

function unknown(obj, allowed, where, errors) {
  for (const key of Object.keys(obj)) {
    if (!allowed.includes(key)) errors.push(`${where}: unknown field "${key}" (allowed: ${allowed.filter((k) => k !== '$schema').join(', ')})`);
  }
}

function text(obj, key, where, errors, { required = false, max = LIMITS.text } = {}) {
  const v = obj[key];
  if (v === undefined) {
    if (required) errors.push(`${where}: "${key}" is required`);
    return;
  }
  if (typeof v !== 'string' || (required && v.trim() === '')) errors.push(`${where}: "${key}" must be ${required ? 'non-empty ' : ''}text`);
  else if (charCount(v) > max) errors.push(`${where}: "${key}" has ${charCount(v)} characters; the limit is ${max}`);
}

function address(a, where, errors) {
  if (!isObj(a)) return void errors.push(`${where} must be an object with ${ADDRESS_REQUIRED.join(', ')}`);
  unknown(a, ADDRESS, where, errors);
  for (const key of ADDRESS) text(a, key, where, errors, { required: ADDRESS_REQUIRED.includes(key) });
  if (typeof a.format === 'string' && !FORMATS.includes(a.format)) errors.push(`${where}: "format" is "${a.format}"; use one of: ${FORMATS.join(', ')}`);
}

function parcel(p, where, errors) {
  if (!isObj(p)) return void errors.push(`${where} must be an object with ${PARCEL.join(', ')}`);
  unknown(p, PARCEL, where, errors);
  for (const key of PARCEL) {
    if (!num(p[key]) || p[key] <= 0) errors.push(`${where}: "${key}" must be a number above 0`);
  }
}

function item(it, where, errors) {
  if (!isObj(it)) return void errors.push(`${where} must be an object`);
  unknown(it, ITEM, where, errors);
  for (const key of ['sku', 'name']) text(it, key, where, errors, { required: true });
  for (const key of ['hs', 'origin']) text(it, key, where, errors);
  if (!Number.isInteger(it.qty) || it.qty < 1 || it.qty > 9999) errors.push(`${where}: "qty" must be a whole number from 1 to 9999`);
  if (!num(it.weight_g) || it.weight_g <= 0) errors.push(`${where}: "weight_g" must be a number above 0 (grams per unit)`);
  if (!num(it.value) || it.value < 0) errors.push(`${where}: "value" must be a number, 0 or more (per unit)`);
  if (typeof it.hs === 'string' && !HS.test(it.hs)) errors.push(`${where}: "hs" is "${it.hs}"; write 4 to 10 digits, such as "6912.00"`);
}

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!isObj(doc)) return { errors: ['the file must hold one JSON object'], warnings };
  unknown(doc, TOP, 'the file', errors);
  for (const key of REQUIRED) if (doc[key] === undefined) errors.push(`"${key}" is required`);
  if (doc.sender !== undefined) {
    if (!isObj(doc.sender)) errors.push('"sender" must be an object');
    else {
      unknown(doc.sender, ['name', 'address'], 'sender', errors);
      text(doc.sender, 'name', 'sender', errors, { required: true });
      if (doc.sender.address === undefined) errors.push('sender: "address" is required');
      else address(doc.sender.address, 'sender.address', errors);
    }
  }
  if (doc.currency !== undefined && !(typeof doc.currency === 'string' && CURRENCY.test(doc.currency))) {
    errors.push('"currency" must be a three-letter code in capitals, such as "GBP"');
  }
  text(doc, 'service', 'the file', errors);
  text(doc, 'date', 'the file', errors);
  if (doc.parcel !== undefined) parcel(doc.parcel, 'parcel', errors);
  if (doc.theme !== undefined && !THEME_IDS.includes(doc.theme)) errors.push(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (doc.orders !== undefined) {
    if (!Array.isArray(doc.orders) || doc.orders.length === 0) errors.push('"orders" must be a list with at least one order');
    else if (doc.orders.length > LIMITS.orders) errors.push(`"orders" holds ${doc.orders.length} orders; the limit is ${LIMITS.orders}`);
    else {
      const seen = new Set();
      doc.orders.forEach((o, i) => {
        const where = `orders[${i}]`;
        if (!isObj(o)) return void errors.push(`${where} must be an object`);
        unknown(o, ORDER, where, errors);
        if (typeof o.id !== 'string' || !isEncodable(o.id)) errors.push(`${where}: "id" is required and may use letters, digits and punctuation only (it becomes the barcode)`);
        else if (charCount(o.id) > LIMITS.id) errors.push(`${where}: "id" has ${charCount(o.id)} characters; the limit is ${LIMITS.id}`);
        else if (seen.has(o.id)) errors.push(`${where}: "id" ${o.id} is used twice`);
        else seen.add(o.id);
        for (const key of ['date', 'service']) text(o, key, where, errors);
        text(o, 'note', where, errors, { max: LIMITS.note });
        if (o.recipient === undefined) errors.push(`${where}: "recipient" is required`);
        else address(o.recipient, `${where}.recipient`, errors);
        if (o.parcel !== undefined) parcel(o.parcel, `${where}.parcel`, errors);
        if (!Array.isArray(o.items) || o.items.length === 0) errors.push(`${where}: "items" must be a list with at least one item`);
        else if (o.items.length > LIMITS.items) errors.push(`${where}: ${o.items.length} items; the limit is ${LIMITS.items}`);
        else o.items.forEach((it, j) => item(it, `${where}.items[${j}]`, errors));
        if (!doc.parcel && !o.parcel) warnings.push(`${where}: no parcel size; the label shows a dash`);
      });
    }
  }
  return { errors, warnings };
}
