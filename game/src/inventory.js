// The Gardener's Greenhouse: the inventory strip — two objects, click to
// pick one up, click a hotspot to use it on, click again to put it down.
import { INVENTORY_BAR } from './config.js';

export const SLOT_SIZE = 44;

/** The on-screen rectangle of an inventory slot, by its index. The slots
 * sit far apart so each item's name fits beside its icon. */
export function slotRect(index) {
  const x = INVENTORY_BAR.x + 16 + index * 220;
  const y = INVENTORY_BAR.y + 6;
  return { x, y, width: SLOT_SIZE, height: SLOT_SIZE };
}

/** Which inventory index sits under a point, or -1. */
export function slotAt(state, x, y) {
  for (let i = 0; i < state.inventory.length; i += 1) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height) return i;
  }
  return -1;
}

/** Click a slot: select that item, or put it down if it is already held. */
export function clickSlot(state, index) {
  const item = state.inventory[index];
  if (!item) return null;
  state.selectedItem = state.selectedItem === item.id ? null : item.id;
  return state.selectedItem;
}

/** The held item object, or null. */
export function selectedItem(state) {
  if (!state.selectedItem) return null;
  return state.inventory.find((item) => item.id === state.selectedItem) ?? null;
}
