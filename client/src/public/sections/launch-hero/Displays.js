/* eslint-disable prefer-const -- 3D scene code from the TopTech Launch hero package, kept as delivered. */
// Live screen textures for the physical devices. Drawn once at setup.
import * as T from "three";
import headphones from "./assets/headphones.webp";

let product;
export async function prepareDisplays() {
  if (!product) {
    product = new Image();
    product.src = headphones;
  }
  await product.decode();
}
function display(width, height, paint) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  function box(x, y, w, h, color, r = 0) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }
  function label(
    text,
    x,
    y,
    size,
    weight = 500,
    color = "#102043",
    family = "Arial, sans-serif",
  ) {
    ctx.fillStyle = color;
    ctx.font = weight + " " + size + "px " + family;
    ctx.fillText(text, x, y);
  }
  function dot(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fill();
  }
  function stroke(points, color, weight = 3) {
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.beginPath();
    for (let i = 0; i < points.length; i++)
      ctx[i ? "lineTo" : "moveTo"](...points[i]);
    ctx.stroke();
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const draw = () => {
    paint({ ctx, box, label, dot, stroke, width, height });
    const glaze = ctx.createLinearGradient(0, 0, width, 0.43 * height);
    for (const [stop, a] of [
      [0, 0.134],
      [0.126, 0.01],
      [0.129, 0.08],
      [0.338, 0.015],
      [0.344, 0],
      [0.847, 0.01],
      [1, 0.104],
    ])
      glaze.addColorStop(stop, "rgba(255,255,255," + a + ")");
    box(0, 0, width, height, glaze);
    map.needsUpdate = true;
  };
  draw();
  return new T.MeshPhysicalMaterial({
    map,
    emissiveMap: map,
    emissive: 0xffffff,
    emissiveIntensity: 0.86,
    color: 0x454a58,
    metalness: 0.12,
    roughness: 0.32,
    clearcoat: 0.27,
    clearcoatRoughness: 0.135,
  });
}
const midnight = "#091429",
  blue = "#134ff2";
export function codeScreen() {
  return display(1080, 676, ({ ctx, box, label, dot, stroke }) => {
    box(0, 0, 1080, 676, "#0c1731");
    box(0, 0, 1080, 55, "#222e48");
    ["#ff6874", "#ffbd4c", "#37d89c"].forEach((c, i) =>
      dot(27 + i * 28, 27, 8, c),
    );
    box(376, 12, 340, 30, "#35425b", 7);
    label("studio  /  workspace", 476, 34, 16, 500, "#d4e4ff");
    box(0, 55, 58, 621, "#152442");
    for (let i = 0; i < 6; i++) {
      let y = 88 + i * 62;
      ctx.lineWidth = 3;
      ctx.strokeStyle = i ? "#71a2eb" : "#dadeff";
      ctx.strokeRect(18, y, 21, 22);
      stroke(
        [
          [23, y - 6],
          [45, y - 6],
          [45, y + 12],
        ],
        ctx.strokeStyle,
      );
    }
    box(58, 55, 465, 45, "#13213c");
    box(58, 55, 181, 45, "#24375a");
    box(58, 55, 181, 4, "#2694ff");
    label("TS", 78, 85, 19, 700, "#50a6ff");
    label("app.tsx", 116, 84, 21, 500, "#e8efff");
    label("api.ts", 269, 85, 21, 500, "#91a5c7");
    const c = [
      "#c59dff",
      "#83dfff",
      "#f786ae",
      "#e5edff",
      "#41d594",
      "#ffbe7e",
    ];
    const lines = [
      [
        ["import ", 0],
        ["{ Router } ", 3],
        ["from ", 0],
        ["'express'", 4],
      ],
      [
        ["import ", 0],
        ["{ db } ", 3],
        ["from ", 0],
        ["'./store'", 4],
      ],
      [],
      [
        ["const ", 0],
        ["app ", 1],
        ["= ", 2],
        ["Router()", 5],
      ],
      [],
      [
        ["app.", 1],
        ["get(", 3],
        ["'/items'", 4],
        [", ", 3],
        ["async ", 0],
        ["(req,", 1],
      ],
      [
        ["  res) ", 1],
        ["=> ", 2],
        ["{", 5],
      ],
      [
        ["  const ", 0],
        ["items ", 1],
        ["= ", 2],
        ["await ", 0],
        ["db", 3],
      ],
      [
        ["    .", 3],
        ["items", 1],
        [".findMany()", 5],
      ],
      [
        ["  return ", 0],
        ["res", 1],
        [".json(", 3],
        ["items", 1],
        [")", 3],
      ],
      [["})", 5]],
      [],
      [
        ["export ", 0],
        ["default ", 2],
        ["app", 1],
      ],
    ];
    lines.forEach((tokens, i) => {
      const y = 137 + 32 * i;
      label("" + (i + 1), 75, y, 18, 400, "#6485af", "monospace");
      let x = 119;
      tokens.forEach(([text, col]) => {
        label(text, x, y, 21, 600, c[col], "monospace");
        x += ctx.measureText(text).width;
      });
    });
    box(520, 55, 560, 593, "#061024");
    const gradient = ctx.createLinearGradient(550, 120, 1020, 620);
    ["#258bff", "#1542df", "#071b6c"].forEach((c, i) =>
      gradient.addColorStop(i / 2, c),
    );
    box(535, 72, 528, 558, gradient, 12);
    ctx.save();
    ctx.clip();
    for (let i = 0; i < 12; i++) {
      ctx.strokeStyle = "#a4edff25";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(1060, 521 + i * 18, 507, 201, -0.63, 0, 2 * Math.PI);
      ctx.stroke();
    }
    ctx.restore();
    ctx.save();
    ctx.lineWidth = 38;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.shadowColor = "#02187097";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 15;
    stroke(
      [
        [693, 240],
        [586, 325],
        [693, 410],
      ],
      "white",
      36,
    );
    stroke(
      [
        [899, 240],
        [1006, 325],
        [899, 410],
      ],
      "white",
      36,
    );
    stroke(
      [
        [837, 191],
        [757, 459],
      ],
      "#daf3ff",
      35,
    );
    ctx.restore();
    box(0, 644, 1080, 32, "#1554d8");
    label("  main     0 errors", 23, 666, 16, 500, "white", "monospace");
    label("TypeScript   UTF-8", 865, 666, 16, 500, "white", "monospace");
  });
}
export function storeScreen(mobile = false) {
  return display(
    mobile ? 520 : 1080,
    mobile ? 1050 : 640,
    ({ ctx, box, label, dot, width, height }) => {
      const g = ctx.createLinearGradient(112, 235, width, height);
      g.addColorStop(0, "#f1f7ff");
      g.addColorStop(0.75, "#c6daff");
      g.addColorStop(1, "#96bafa");
      box(0, 0, width, height, g);
      const top = mobile ? 142 : 78;
      box(0, 0, width, top, "#ffffff");
      for (let i = 0; i < 5; i++) {
        const h = [12, 25, 35, 22, 14][i];
        box(42 + i * 7, (mobile ? 98 : 39) - h / 2, 4.7, h, blue, 3);
      }
      label("Forma", 83, mobile ? 108 : 49, mobile ? 31 : 29, 700, midnight);
      if (mobile) {
        box(441, 87, 40, 4, midnight, 1);
        box(441, 99, 40, 4, midnight, 1);
        box(441, 111, 40, 4, midnight, 1);
      } else {
        label(
          "Collection        Sound        Studio        Support",
          383,
          48,
          20,
          500,
          midnight,
        );
        box(930, 18, 103, 40, midnight, 20);
        label("Shop", 959, 45, 19, 700, "#fff");
      }
      const X = mobile ? 71 : 61;
      const y = mobile ? 250 : 303;
      label("Studio Pro", X, y, mobile ? 79 : 86, 700, midnight);
      label(
        "Wireless headphones",
        X + 5,
        y + 50,
        mobile ? 30 : 31,
        500,
        "#354763",
      );
      const bx = mobile ? 123 : X + 4,
        by = mobile ? 832 : 408;
      box(bx, by, mobile ? 270 : 200, mobile ? 79 : 58, blue, 46);
      label(
        "Shop now",
        bx + (mobile ? 54 : 43),
        by + (mobile ? 52 : 38),
        mobile ? 36 : 24,
        700,
        "white",
      );
      const size = mobile ? 445 : 484;
      const px = mobile ? 38 : 484,
        py = mobile ? 325 : 87;
      ctx.save();
      ctx.translate(px + size * 0.51, py + size * 0.992);
      ctx.scale(1, 0.119);
      const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 182);
      shadow.addColorStop(0, "#0c285c94");
      shadow.addColorStop(1, "#4277b900");
      box(-182, -182, 364, 364, shadow);
      ctx.restore();
      ctx.drawImage(product, px, py, size, (size * 760) / 700);

      for (let i = 0; i < 3; i++)
        dot(
          width / 2 + 24 * (i - 1),
          height - (mobile ? 68 : 28),
          i === 0 ? 7 : 5,
          i === 0 ? blue : "#879ab5",
        );
    },
  );
}
export function searchScreen() {
  return display(1080, 770, ({ ctx, box, dot, label, stroke }) => {
    box(0, 0, 1080, 770, "#ffffff");
    box(0, 0, 1080, 62, "#e9f1fa");
    ["#ee5668", "#f8b73e", "#29be78"].forEach((c, i) =>
      dot(37 + 29 * i, 31, 8.5, c),
    );
    box(202, 13, 680, 35, "#fff", 20);
    label("search.google.com", 463, 37, 17, 500, "#69798e");
    let x = 41;
    [..."Google"].forEach((ch, i) => {
      label(
        ch,
        x,
        166,
        82,
        600,
        ["#3876ef", "#e83730", "#ffac03", "#3876ef", "#19a655", "#e83730"][i],
      );
      x += ctx.measureText(ch).width - 5;
    });
    box(313, 96, 700, 89, "#d9e3f1", 50);
    box(317, 100, 692, 81, "#fff", 48);
    label("Search performance", 359, 151, 33, 500, "#263854");
    ctx.strokeStyle = blue;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(950, 134, 16, 0, 2 * Math.PI);
    ctx.stroke();
    stroke(
      [
        [961, 146],
        [977, 161],
      ],
      blue,
      7,
    );
    box(0, 220, 1080, 550, "#eef4fc");
    box(42, 257, 990, 467, "white", 34);
    box(42, 257, 260, 117, "#1752ed", 15);
    box(287, 257, 250, 117, "#4234bd", 14);
    label("Total clicks", 68, 298, 24, 600, "white");
    label("12.8K", 66, 354, 51, 600, "white");
    label("Impressions", 317, 298, 24, 600, "white");
    label("364K", 317, 354, 51, 600, "white");
    for (let j = 0; j < 5; j++) box(78, 436 + j * 53, 919, 2, "#dfeaff");
    const data = [
      0.12, 0.17, 0.31, 0.27, 0.34, 0.48, 0.32, 0.43, 0.42, 0.48, 0.45, 0.66,
      0.57, 0.65, 0.62, 0.72, 0.69, 0.88, 0.84, 0.96,
    ];
    const line = data.map((v, i) => [83 + i * 47, 660 - v * 277]);
    const fill = ctx.createLinearGradient(0, 400, 0, 668);
    fill.addColorStop(0, "#659aff8f");
    fill.addColorStop(1, "#effaff3c");
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(83, 660);
    for (const [x, y] of line) ctx.lineTo(x, y);
    ctx.lineTo(line.at(-1)[0], 660);
    ctx.closePath();
    ctx.fill();
    stroke(line, "#0a55ef", 10);
    stroke(
      line.map(([x, y], i) => [
        x,
        610 + (y - 610) * 0.58 + Math.sin(i * 1.65) * 26,
      ]),
      "#5531c5",
      6,
    );
    line.forEach(([x, y], i) => {
      if (i % 3 === 0) dot(x, y, 10, blue);
    });
  });
}
