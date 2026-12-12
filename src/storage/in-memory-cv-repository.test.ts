import { InMemoryCVRepository } from '~/storage/in-memory-cv-repository'
import { describeCVRepositoryContract } from '~/storage/testing/cv-repository-contract'
import { testStoredContext } from '~/storage/testing/fixtures'

describeCVRepositoryContract('InMemoryCVRepository', async (records = []) => {
  return new InMemoryCVRepository({ context: testStoredContext(), records })
})
