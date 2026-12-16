// Where the floating card sits in each service illustration (the 1600 × 960 images the
// owner generated). On hover the card is lifted off the picture: a copy of the same uploaded
// image, clipped to this box, pops forward. Values are percentages of the image:
// [top, right, bottom, left, originX, originY, shiftX, shiftY].
// The lift is only used when the uploaded image has this shape (5:3), so a different
// picture uploaded later never gets a misplaced card.
export const LAYER_ASPECT = 1600 / 960;

export const SERVICE_IMAGE_LAYERS = {
  'ai-automation': [58.85, 8.88, 7.29, 55.31, 73.22, 75.78, -1.07, -1.02],
  'cloud-devops': [59.69, 10.12, 11.46, 55.31, 72.59, 74.11, -1.04, -0.87],
  'social-media-management': [43.96, 7.94, 18.96, 70.19, 81.12, 62.50, -0.66, -1.11],
  'custom-software-development': [51.77, 10.62, 13.54, 56.38, 72.88, 69.11, -0.99, -1.04],
  'digital-marketing': [26.25, 8.38, 34.58, 71.88, 81.75, 45.83, -0.59, -1.18],
  'ecommerce-development': [34.38, 9.00, 11.46, 68.75, 79.88, 61.46, -0.67, -1.62],
  'facebook-ads': [54.17, 11.25, 15.42, 56.56, 72.66, 69.38, -0.97, -0.91],
  'services-find-the-right-service': [29.69, 14.37, 13.54, 53.62, 69.62, 58.07, -0.96, -1.70],
  'instagram-ads': [36.15, 4.50, 27.08, 71.75, 83.62, 54.53, -0.71, -1.10],
  'it-consulting-support': [57.29, 5.62, 10.21, 65.31, 79.84, 73.54, -0.87, -0.97],
  'mobile-app-development': [5.21, 34.06, 5.42, 33.88, 49.91, 49.90, -0.96, -2.68],
  'mvp-development': [34.90, 11.06, 28.44, 67.94, 78.44, 53.23, -0.63, -1.10],
  'reels-production': [26.04, 6.12, 31.04, 73.44, 83.66, 47.50, -0.61, -1.29],
  'saas-development': [47.60, 40.94, 14.79, 42.69, 50.88, 66.41, -0.49, -1.13],
  'seo-services': [57.29, 8.25, 10.21, 59.88, 75.81, 73.54, -0.96, -0.97],
  'web-application-development': [26.56, 8.12, 14.79, 72.19, 82.03, 55.89, -0.59, -1.76],
};

export function imageLayer(key, media) {
  const box = SERVICE_IMAGE_LAYERS[key];
  if (!box || !media?.width || !media?.height) return null;
  if (Math.abs(media.width / media.height - LAYER_ASPECT) > 0.02) return null;
  const [t, r, b, l, ox, oy, tx, ty] = box;
  return {
    clip: `inset(${t}% ${r}% ${b}% ${l}% round 1.75% / 2.9%)`,
    origin: `${ox}% ${oy}%`,
    shift: `translate(${tx}%, ${ty}%)`,
  };
}
