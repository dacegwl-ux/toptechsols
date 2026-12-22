// The outlines follow the four distinct enamel faces on the original T.
// Both the chrome walls and the enamel cap follow exactly the same profile.
export const keyOutline = [
  "M286 149 L307 129 Q310 125 318 125 L545 126 Q554 126 549 133 L505 186 Q503 190 495 191 L448 191 L386 294 Q383 300 374 300 H291 Q281 300 286 293 L351 206 H260 Q252 206 257 201 L272 186 Q275 182 280 182 H369 L389 175 L363 175 L393 147 H294 Q286 147 286 149 Z",
  "M205 173 L224 156 Q227 153 235 153 L389 153 L363 175 Q361 178 351 178 H211 Q202 178 205 173 Z",
  "M166 202 L184 185 Q186 182 194 182 H264 L247 204 Q245 207 237 207 H171 Q163 207 166 202 Z",
  "M188 230 L205 214 Q207 211 214 211 H336 L319 232 Q317 236 310 236 H193 Q183 236 188 230 Z",
].join(" ");
export const seam = "M41 275 Q45 287 59 296 L297 446 C329 466 377 468 411 448 L658 297 Q674 288 679 275";
export const restHeight = 19;
export const pressDuration = .84;
export function pressHeight(from, t) {
  // Fast bottom-out, free travel and a damped catch at the top.
  const points = [[0,from],[.187,1],[.479,58],[.695,22],[.86,36],[1,31]];
  for (let i=1; i<points.length; i++) {
    const [b, end] = points[i], [a, start] = points[i-1];
    if (t <= b) {
      const u = Math.max(0,(t-a)/(b-a));
      return start + (end-start) * u*u*(3-2*u);
    }
  }
  return 31;
}
