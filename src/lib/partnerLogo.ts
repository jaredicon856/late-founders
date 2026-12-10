// Server only: sharp cannot load in the browser bundle.

// Logos are stored small: at most 320px, transparency kept. SVGs are turned
// into PNGs so no script inside one can ever be served.
export async function shrinkLogo(bytes: Uint8Array): Promise<{ bytes: Uint8Array; mimeType: string } | null> {
  try {
    const sharp = (await import("sharp")).default;
    const out = await sharp(bytes, { density: 300 })
      .resize({ width: 320, height: 320, fit: "inside", withoutEnlargement: false })
      .png({ compressionLevel: 9 })
      .toBuffer();
    return { bytes: new Uint8Array(out), mimeType: "image/png" };
  } catch {
    return null;
  }
}
