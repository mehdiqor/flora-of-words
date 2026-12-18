import { Capacitor } from "@capacitor/core";
import { App } from "@capacitor/app";
import { Directory, Filesystem } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";

export const native = Capacitor.isNativePlatform();
const prefix = "floraofwords://gift/";
export function linkBase() {
  return native || location.protocol === "file:"
    ? prefix
    : location.href.split("#")[0];
}
export function readLink(value: string) {
  const url = new URL(value);
  if (
    url.protocol !== "https:" &&
    url.protocol !== "http:" &&
    !value.startsWith(prefix)
  )
    throw Error();
  const params = new URLSearchParams(url.hash.slice(1));
  if (!params.get("to")?.trim() || !params.get("note")?.trim()) throw Error();
  return params;
}
export async function listenForGifts(open: (link: string) => void) {
  if (!native) return;
  await App.addListener("appUrlOpen", (e) => open(e.url));
  const launch = await App.getLaunchUrl();
  if (launch && !location.hash) open(launch.url);
}
export async function saveFile(blob: Blob, name: string) {
  if (!native) {
    const a = document.createElement("a");
    a.download = name;
    a.href = URL.createObjectURL(blob);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    return;
  }
  const file = { directory: Directory.Cache, path: Date.now() + "-" + name };
  const block = 768 * 1024;
  for (let offset = 0; offset < blob.size; offset += block) {
    const data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(",")[1]);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob.slice(offset, offset + block));
    });
    if (offset === 0) await Filesystem.writeFile({ ...file, data });
    else await Filesystem.appendFile({ ...file, data });
  }
  const { uri } = await Filesystem.getUri(file);
  await Share.share({ files: [uri], title: name });
}