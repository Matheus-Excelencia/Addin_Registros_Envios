import { OfficeInventoryReader } from './inventory';
import type { ReadRunner } from './read-host';
import type { RequirementProbe } from './capabilities';

/** Runtime provides a local opaque fingerprint of the Office document URL, not an auth token.
 * Lock to the initial fingerprint before constructing the inventory reader. */
export async function createBoundInventory(run: ReadRunner['run'], fingerprint: () => Promise<string>, probe: RequirementProbe): Promise<OfficeInventoryReader> {
  const initial = await fingerprint();
  if (!/^[a-f0-9]{64}$/.test(initial)) throw Error('unavailable');
  const runner: ReadRunner = {
    run: callback => run(callback),
    async bindingKey() {
      const current = await fingerprint();
      if (current !== initial) throw { code: 'ItemNotFound' };
      return initial;
    }
  };
  return new OfficeInventoryReader(runner, probe, initial);
}
