const BASE32 = '0123456789bcdefghjkmnpqrstuvwxyz';

interface Bounds {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

/**
 * Mã hóa tọa độ (latitude, longitude) thành chuỗi Geohash chuẩn base32.
 * Lưu ý bảo mật: chỉ dùng ở backend để lọc bán kính, không trả chuỗi chi tiết về client.
 */
export function encodeGeohash(
  latitude: number,
  longitude: number,
  precision = 7,
): string {
  let idx = 0;
  let bit = 0;
  let evenBit = true;
  let geohash = '';

  let latMin = -90;
  let latMax = 90;
  let lngMin = -180;
  let lngMax = 180;

  while (geohash.length < precision) {
    if (evenBit) {
      const lngMid = (lngMin + lngMax) / 2;
      if (longitude >= lngMid) {
        idx = idx * 2 + 1;
        lngMin = lngMid;
      } else {
        idx = idx * 2;
        lngMax = lngMid;
      }
    } else {
      const latMid = (latMin + latMax) / 2;
      if (latitude >= latMid) {
        idx = idx * 2 + 1;
        latMin = latMid;
      } else {
        idx = idx * 2;
        latMax = latMid;
      }
    }

    evenBit = !evenBit;
    bit += 1;

    if (bit === 5) {
      geohash += BASE32.charAt(idx);
      bit = 0;
      idx = 0;
    }
  }

  return geohash;
}

export function decodeGeohashBounds(geohash: string): Bounds {
  let evenBit = true;
  let latMin = -90;
  let latMax = 90;
  let lngMin = -180;
  let lngMax = 180;

  for (const ch of geohash.toLowerCase()) {
    const idx = BASE32.indexOf(ch);
    if (idx === -1) {
      throw new Error(`Invalid geohash character: ${ch}`);
    }
    for (let mask = 16; mask > 0; mask >>= 1) {
      if (evenBit) {
        const lngMid = (lngMin + lngMax) / 2;
        if ((idx & mask) !== 0) {
          lngMin = lngMid;
        } else {
          lngMax = lngMid;
        }
      } else {
        const latMid = (latMin + latMax) / 2;
        if ((idx & mask) !== 0) {
          latMin = latMid;
        } else {
          latMax = latMid;
        }
      }
      evenBit = !evenBit;
    }
  }

  return { minLat: latMin, maxLat: latMax, minLng: lngMin, maxLng: lngMax };
}

/**
 * Chọn độ chính xác Geohash phù hợp cho bán kính 1-10km
 * - <= 5km -> precision 5 (ô ~4.9km x 4.9km)
 * - > 5km  -> precision 4 (ô ~39km x 19.5km)
 */
export function getPrecisionForRadiusKm(radiusKm: number): number {
  return radiusKm <= 5 ? 5 : 4;
}

/**
 * Trả về tập 9 ô Geohash (ô trung tâm + 8 ô lân cận) để khắc phục lỗi biên ô khi quét Radar.
 */
export function getGeohashNineCellPrefixes(
  geohash: string,
  radiusKm: number,
): string[] {
  const precision = getPrecisionForRadiusKm(radiusKm);
  const center = geohash.slice(0, precision);
  const bounds = decodeGeohashBounds(center);
  const latStep = bounds.maxLat - bounds.minLat;
  const lngStep = bounds.maxLng - bounds.minLng;
  const centerLat = (bounds.minLat + bounds.maxLat) / 2;
  const centerLng = (bounds.minLng + bounds.maxLng) / 2;

  const prefixes = new Set<string>();
  for (let dLat = -1; dLat <= 1; dLat += 1) {
    for (let dLng = -1; dLng <= 1; dLng += 1) {
      const lat = Math.max(-89.999, Math.min(89.999, centerLat + dLat * latStep));
      let lng = centerLng + dLng * lngStep;
      if (lng > 180) lng -= 360;
      if (lng < -180) lng += 360;
      prefixes.add(encodeGeohash(lat, lng, precision));
    }
  }

  return Array.from(prefixes);
}
