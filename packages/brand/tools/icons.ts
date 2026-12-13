import sharp from "sharp";

type RasterOptions = { width?: number; opaque?: boolean };

const windowsSizes = [16, 24, 32, 48, 64, 128, 256];
const macSlots = {
  icp4: 16,
  icp5: 32,
  icp6: 64,
  ic07: 128,
  ic08: 256,
  ic09: 512,
  ic10: 1024,
  ic11: 32,
  ic12: 64,
  ic13: 256,
  ic14: 512,
};

export function png(source: string, { width, opaque = false }: RasterOptions = {}) {
  const image = sharp(Buffer.from(source), { density: width && width > 512 ? 288 : 72 });
  if (width) image.resize(width);
  if (opaque) image.removeAlpha();
  return image.png().toBuffer();
}

export function frames(source: string) {
  const cache = new Map<number, Promise<Buffer>>();
  return (size: number) => {
    const frame = cache.get(size) ?? png(source, { width: size });
    cache.set(size, frame);
    return frame;
  };
}

export async function ico(render: ReturnType<typeof frames>, sizes = windowsSizes) {
  const directory = Buffer.alloc(6 + sizes.length * 16);
  directory.writeUInt16LE(1, 2);
  directory.writeUInt16LE(sizes.length, 4);
  const images = await Promise.all(sizes.map(render));
  let offset = directory.length;
  for (const [index, image] of images.entries()) {
    const entry = 6 + index * 16;
    const size = sizes[index] % 256;
    directory[entry] = directory[entry + 1] = size;
    directory.writeUInt16LE(1, entry + 4);
    directory.writeUInt16LE(32, entry + 6);
    directory.writeUInt32LE(image.length, entry + 8);
    directory.writeUInt32LE(offset, entry + 12);
    offset += image.length;
  }
  return Buffer.concat([directory, ...images]);
}

export async function icns(render: ReturnType<typeof frames>) {
  const header = Buffer.alloc(8);
  header.write("icns");
  const parts: Buffer[] = [header];
  for (const [tag, size] of Object.entries(macSlots)) {
    const image = await render(size);
    const record = Buffer.alloc(8);
    record.write(tag);
    record.writeUInt32BE(record.length + image.length, 4);
    parts.push(record, image);
  }
  const file = Buffer.concat(parts);
  file.writeUInt32BE(file.length, 4);
  return file;
}
