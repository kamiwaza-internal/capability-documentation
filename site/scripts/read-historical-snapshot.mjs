// Local readback only. The caller supplies the ID and byte hash from frozen Git/Kit inputs.
import {createHash} from 'node:crypto';
import {requireValue, shape} from './local-stamps.mjs';
import {snapshotRelease} from '../src/value-stream-snapshot.mjs';

export function readHistoricalSnapshot(bytes, pin) {
  if (pin === undefined) return snapshotRelease(JSON.parse(bytes));
  shape(pin, ['snapshotId', 'sha256']);
  requireValue(typeof pin.snapshotId === 'string' && /^postgres-[a-f0-9]{24}$/.test(pin.snapshotId),
    'Invalid historical snapshot ID pin');
  requireValue(createHash('sha256').update(bytes).digest('hex') === pin.sha256,
    'Historical snapshot bytes differ from the frozen Git/Kit input');
  return snapshotRelease(JSON.parse(bytes), pin.snapshotId);
}
