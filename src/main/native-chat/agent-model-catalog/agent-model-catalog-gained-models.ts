import { modelsGainedAt } from '../../claude/model-catalog/claude-published-models'
import type { AgentModelCatalogBinding } from './agent-model-catalog-snapshot'
import type { AgentModelCatalogStore } from './agent-model-catalog-store'

/** Whether Orca's list gained a model this account's older listing lacks: one new listing per
 *  account and change. Its other folders list again on their own clock. */
export function createGainedModelRelist(
  store: AgentModelCatalogStore
): (bound: AgentModelCatalogBinding | undefined) => boolean {
  let relisted: { at: number; accounts: Set<string> } = { at: 0, accounts: new Set() }
  return (bound) => {
    const entry = bound && store.observation(bound.fingerprint)
    if (!entry || store.isListing(bound.fingerprint)) {
      return false
    }
    const listed = new Set(entry.models.map((row) => row.resolvedModel || row.id))
    const at = modelsGainedAt(bound.agent, listed)
    if (at === null || entry.fetchedAt >= at) {
      return false
    }
    if (relisted.at !== at) {
      relisted = { at, accounts: new Set() }
    }
    const first = !relisted.accounts.has(bound.base)
    relisted.accounts.add(bound.base)
    return first
  }
}
