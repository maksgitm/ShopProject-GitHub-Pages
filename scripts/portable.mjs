import { readFile, writeFile, rm } from 'node:fs/promises'
import { resolve } from 'node:path'

// Embed the compiled assets so the demo can open directly from the file system.
const dir = resolve('dist')
const entry = resolve(dir, 'index.html')
let html = await readFile(entry, 'utf8')
const script = html.match(/<script\b[^>]*src="([^"]+)"[^>]*><\/script>/)
const style = html.match(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/)
if (!script || !style) throw new Error('Compiled assets were not found.')
const js = await readFile(resolve(dir, script[1]), 'utf8')
const css = await readFile(resolve(dir, style[1]), 'utf8')
html = html.replace(script[0], () => '<script type="module">' + js.replace(/<\/script/gi, '<\\/script') + '</script>')
html = html.replace(style[0], () => '<style>' + css + '</style>')
await writeFile(entry, html)
await rm(resolve(dir, script[1]))
await rm(resolve(dir, style[1]))

