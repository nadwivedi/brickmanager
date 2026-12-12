// Pictures for brick types and raw materials, used by the dashboard's Stock Overview and the raw material lists.
// Kept in frontend/public, so they are served from the site root
export const stockBricks = '/bricks_icon_v2_transparent.png';
export const stockCement = '/cement_bag_transparent.png';
const stockSand = '/sand_transparent.png';
const stockRakhad = '/rakhad_transparent.png';

// Raw material pictures, picked from the material's name (English, Hinglish or Hindi)
const MATERIAL_IMAGES = [
  [/cement|ciment|siment|सीमेंट|सिमेंट/, stockCement],
  [/sand|reti|ret\b|balu|baalu|रेत|रेती|बालू/, stockSand],
  [/rakhad|rakh|ash|dust|powder|stone|gravel|gitti|giti|aggregate|chip|राखड़|राख|गिट्टी|पत्थर/, stockRakhad],
];
// Counted in bags (bag, bori, katta) means cement, whatever the material is called
const BAG_UNIT = /^(bags?|bori|boris|katta|kattas|बोरी|कट्टा)$/i;
export const materialImage = (name = '', unit = '') => {
  const n = name.toLowerCase();
  return MATERIAL_IMAGES.find(([re]) => re.test(n))?.[1] || (BAG_UNIT.test(unit.trim()) ? stockCement : undefined);
};
