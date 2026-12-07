import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractMotionPhotoFromBuffer,
  MAX_LIVE_VIDEO_BYTES,
} from './livePhotoParser';

function concatBytes(...chunks: Uint8Array[]): Uint8Array {
  const total = chunks.reduce((sum, c) => sum + c.length, 0);
  const out = new Uint8Array(total);
  let pos = 0;
  for (const c of chunks) {
    out.set(c, pos);
    pos += c.length;
  }
  return out;
}

function makeMp4Box(type: string, payload: Uint8Array): Uint8Array {
  const size = 8 + payload.length;
  const out = new Uint8Array(size);
  out[0] = (size >>> 24) & 0xff;
  out[1] = (size >>> 16) & 0xff;
  out[2] = (size >>> 8) & 0xff;
  out[3] = size & 0xff;
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(payload, 8);
  return out;
}

function asciiBytes(str: string): Uint8Array {
  const out = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) out[i] = str.charCodeAt(i);
  return out;
}

function makeSyntheticMp4(brand = 'mp42', mdatLen = 64): Uint8Array {
  // ftyp box: majorBrand(4) + minorVersion(4) + compatibleBrands(8)
  const ftypPayload = concatBytes(
    asciiBytes(brand),
    new Uint8Array([0, 0, 0, 0]),
    asciiBytes('isommp41')
  );
  const ftyp = makeMp4Box('ftyp', ftypPayload);
  const mdat = makeMp4Box('mdat', new Uint8Array(mdatLen).fill(0xab));
  const moov = makeMp4Box('moov', new Uint8Array(24).fill(0xcd));
  return concatBytes(ftyp, mdat, moov);
}

function makeSyntheticJpeg(xmpXml?: string): Uint8Array {
  const soi = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
  const jfif = new Uint8Array(14).fill(0x11);
  const xmp = xmpXml ? asciiBytes(xmpXml) : new Uint8Array(0);
  const body = new Uint8Array(120).fill(0x33);
  const eoi = new Uint8Array([0xff, 0xd9]);
  return concatBytes(soi, jfif, xmp, body, eoi);
}

test('extractMotionPhotoFromBuffer returns null for ordinary static JPEG and non-JPEG', () => {
  const normalJpeg = makeSyntheticJpeg();
  assert.equal(extractMotionPhotoFromBuffer(normalJpeg), null);

  const fakePng = concatBytes(
    new Uint8Array([0x89, 0x50, 0x4e, 0x47]),
    new Uint8Array(200),
    makeSyntheticMp4()
  );
  assert.equal(extractMotionPhotoFromBuffer(fakePng), null);
});

test('extractMotionPhotoFromBuffer splits Google/Xiaomi XMP v1 MicroVideoOffset Motion Photo', () => {
  const mp4 = makeSyntheticMp4('mp42', 80);
  const xmp = `<x:xmpmeta><rdf:RDF><rdf:Description GCamera:MicroVideo="1" GCamera:MicroVideoOffset="${mp4.length}"/></rdf:RDF></x:xmpmeta>`;
  const jpeg = makeSyntheticJpeg(xmp);
  const combined = concatBytes(jpeg, mp4);

  const result = extractMotionPhotoFromBuffer(combined);
  assert.ok(result, 'should detect XMP v1 Motion Photo');
  assert.equal(result.videoMimeType, 'video/mp4');
  assert.equal(result.imageBytes.length, jpeg.length);
  assert.equal(result.videoBytes.length, mp4.length);
  assert.deepEqual(result.videoBytes, mp4);
});

test('extractMotionPhotoFromBuffer splits XMP v2 Container:Directory MotionPhoto', () => {
  const mp4 = makeSyntheticMp4('isom', 96);
  const xmp =
    `<x:xmpmeta><rdf:RDF>` +
    `<Container:Directory><rdf:Seq>` +
    `<rdf:li><Container:Item Item:Mime="image/jpeg" Item:Semantic="Primary"/></rdf:li>` +
    `<rdf:li><Container:Item Item:Mime="video/mp4" Item:Semantic="MotionPhoto" Item:Length="${mp4.length}"/></rdf:li>` +
    `</rdf:Seq></Container:Directory>` +
    `</rdf:RDF></x:xmpmeta>`;
  const jpeg = makeSyntheticJpeg(xmp);
  const combined = concatBytes(jpeg, mp4);

  const result = extractMotionPhotoFromBuffer(combined);
  assert.ok(result, 'should detect XMP v2 Motion Photo');
  assert.equal(result.imageBytes.length, jpeg.length);
  assert.deepEqual(result.videoBytes, mp4);
});

test('extractMotionPhotoFromBuffer splits Samsung MotionPhoto_Data and trims SEFT trailer', () => {
  const jpeg = makeSyntheticJpeg();
  const marker = asciiBytes('MotionPhoto_Data');
  const mp4 = makeSyntheticMp4('mp42', 72);
  const samsungTrailer = asciiBytes('SEFT_VENDOR_TRAILER_BYTES_123456');
  const combined = concatBytes(jpeg, marker, mp4, samsungTrailer);

  const result = extractMotionPhotoFromBuffer(combined);
  assert.ok(result, 'should detect Samsung Motion Photo');
  assert.equal(result.imageBytes.length, jpeg.length);
  assert.equal(result.videoBytes.length, mp4.length);
  assert.deepEqual(result.videoBytes, mp4);
});

test('extractMotionPhotoFromBuffer splits vendor-agnostic trailing MP4 (Huawei/Honor/MIUI)', () => {
  const jpeg = makeSyntheticJpeg();
  const mp4 = makeSyntheticMp4('qt  ', 64);
  const combined = concatBytes(jpeg, mp4);

  const result = extractMotionPhotoFromBuffer(combined);
  assert.ok(result, 'should detect trailing MP4 via box chain validation');
  assert.equal(result.imageBytes.length, jpeg.length);
  assert.deepEqual(result.videoBytes, mp4);
});

test('extractMotionPhotoFromBuffer rejects oversized embedded video above MAX_LIVE_VIDEO_BYTES', () => {
  const jpeg = makeSyntheticJpeg();
  const ftyp = makeMp4Box(
    'ftyp',
    concatBytes(asciiBytes('mp42'), new Uint8Array(4), asciiBytes('isommp41'))
  );
  const hugeMdat = makeMp4Box('mdat', new Uint8Array(MAX_LIVE_VIDEO_BYTES + 1024));
  const moov = makeMp4Box('moov', new Uint8Array(24));
  const combined = concatBytes(jpeg, ftyp, hugeMdat, moov);

  assert.equal(extractMotionPhotoFromBuffer(combined), null);
});
