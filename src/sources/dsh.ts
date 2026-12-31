import { opendir } from 'node:fs/promises'
import { join } from 'node:path'

// ccusage handles DeepSeek Harness usage, but 20.1.7 silently skips unknown versions.
// Check filenames only so a new format doesn't look like a year without usage.
export async function unknownDshGeneration(dir: string): Promise<boolean> {
  try {
    for await (const item of await opendir(dir)) {
      const match = /^session\.v(\d+)\.jsonl(?:\.zstd)?$/.exec(item.name)
      if (match && Number(match[1]) > 4) return true
      if (item.isDirectory() && (await unknownDshGeneration(join(dir, item.name)))) return true
    }
    return false
  } catch (error) {
    return (error as NodeJS.ErrnoException).code !== 'ENOENT'
  }
}
