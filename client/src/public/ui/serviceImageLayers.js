// Where the floating card sits in each service illustration (the 1600 × 960 images the
// owner generated). On hover the card is lifted off the picture: a copy of the same uploaded
// image, clipped to this box, pops forward. Values are percentages of the image:
// [top, right, bottom, left, originX, originY, shiftX, shiftY].
// The lift is only used when the uploaded image has this shape (5:3), so a different
// picture uploaded later never gets a misplaced card.
export const LAYER_ASPECT = 1600 / 960;

export const SERVICE_IMAGE_LAYERS = {
  'ai-automation': [62.29, 9.50, 11.98, 60.50, 75.50, 75.16, -0.90, -0.77],
  'cloud-devops': [74.69, 4.56, 10.62, 57.50, 76.47, 82.03, -1.14, -0.44],
  'social-media-management': [48.02, 4.00, 11.25, 72.38, 84.19, 68.39, -0.71, -1.22],
  'custom-software-development': [54.27, 3.25, 12.92, 61.12, 78.94, 70.68, -1.07, -0.98],
  'digital-marketing': [30.21, 5.69, 24.90, 73.06, 83.69, 52.66, -0.64, -1.35],
  'ecommerce-development': [33.33, 4.38, 9.90, 63.94, 79.78, 61.72, -0.95, -1.70],
  'facebook-ads': [53.75, 4.38, 11.25, 63.25, 79.44, 71.25, -0.97, -1.05],
  'services-find-the-right-service': [48.02, 4.19, 25.00, 62.00, 78.91, 61.51, -1.01, -0.81],
  'instagram-ads': [35.62, 8.88, 32.08, 63.44, 77.28, 51.77, -0.83, -0.97],
  'it-consulting-support': [63.96, 4.00, 9.17, 64.56, 80.28, 77.40, -0.94, -0.81],
  'mobile-app-development': [4.90, 33.81, 5.62, 33.81, 50.00, 49.64, -0.97, -2.68],
  'mvp-development': [75.62, 5.00, 8.65, 65.31, 80.16, 83.49, -0.89, -0.47],
  'reels-production': [40.00, 5.88, 28.33, 78.88, 86.50, 55.83, -0.46, -0.95],
  'saas-development': [39.69, 5.12, 16.35, 72.88, 83.88, 61.67, -0.66, -1.32],
  'seo-services': [30.73, 8.56, 22.40, 70.06, 80.75, 54.17, -0.64, -1.41],
  'web-application-development': [25.31, 5.75, 9.17, 76.25, 85.25, 58.07, -0.54, -1.97],
};

export function imageLayer(key, media) {
  const box = SERVICE_IMAGE_LAYERS[key];
  if (!box || !media?.width || !media?.height) return null;
  if (Math.abs(media.width / media.height - LAYER_ASPECT) > 0.02) return null;
  const [t, r, b, l, ox, oy, tx, ty] = box;
  // A panel that fills most of the picture's height has no room to grow: lift it less.
  const tall = 100 - t - b > 60;
  return {
    clip: `inset(${t}% ${r}% ${b}% ${l}% round 1.75% / 2.9%)`,
    origin: `${ox}% ${oy}%`,
    shift: tall ? 'translate(0, 0)' : `translate(${tx}%, ${ty}%)`,
    scale: tall ? 1.07 : 1.16,
  };
}
