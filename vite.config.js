import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The home page only needs a few numbers and the Qur'an verses from the big
// faith/fun/travels databases. This virtual module reads them at build time and
// exports just that summary, so ~130 KB of JSON stays out of the main bundle
// (the full data still loads with the Faith and Pastimes pages).
const SUMMARY_ID = 'virtual:home-summary'
const dbFile = (name) => fileURLToPath(new URL(`./db/${name}.json`, import.meta.url))

function homeSummary() {
  return {
    name: 'home-summary',
    resolveId(id) {
      if (id === SUMMARY_ID) return '\0' + SUMMARY_ID
    },
    load(id) {
      if (id !== '\0' + SUMMARY_ID) return
      const read = (name) => {
        this.addWatchFile(dbFile(name))
        return JSON.parse(readFileSync(dbFile(name), 'utf8'))
      }
      const faith = read('faith')
      const fun = read('fun')
      const travels = read('travels')
      const summary = {
        quranVerses: faith.quranVerses.map(({ arabic, translation, bnMeaning, reference, referenceBn }) => ({
          arabic, translation, bnMeaning, reference, referenceBn,
        })),
        watchedCount: fun.watched.length,
        gamesCount: fun.gamesPlayed.reduce((n, g) => n + (g.series?.length || 1), 0),
        placesVisited: travels.destinations.filter((d) => d.visited).length,
        favoritePlaces: travels.destinations.filter((d) => d.favorite).map(({ id, name, nameBn }) => ({ id, name, nameBn })),
      }
      return Object.entries(summary).map(([k, v]) => `export const ${k} = ${JSON.stringify(v)};`).join('\n')
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), homeSummary()],
  // The game copy and its 2.7 GB map source are plain files: don't watch them
  server: { watch: { ignored: ['**/game-src/**', '**/public/games/**'] } },
})
