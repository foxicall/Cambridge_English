import { timedFetch } from "./network"

const packs = new Map<string, Blob>()
export async function clip(text: string, signal: AbortSignal) {
  const { default: index } = await import("./library.json")
  if (signal.aborted || !Object.hasOwn(index, text)) return
  const [name, start, end] = index[text as keyof typeof index] as [string, number, number]
  let pack = packs.get(name)
  if (!pack) {
    const base = document.querySelector("base")?.href ?? location.origin + "/"
    const url = new URL("speech/" + name + ".bin", base)
    const response = await timedFetch(url.href, {}, signal, 6000)
    pack = await response.blob()
    if (pack.size < end) throw Error("The audio file was incomplete.")
    if (packs.size >= 4) packs.delete(packs.keys().next().value!)
    packs.set(name, pack)
  }
  return pack.slice(start, end, "audio/mpeg")
}
