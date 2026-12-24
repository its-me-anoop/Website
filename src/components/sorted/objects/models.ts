import * as T from "three";
import {
  batch,
  box,
  group,
  disc,
  panel,
  cable,
  shell,
  screen,
  button,
  lilac,
  lavender,
  plum,
  ink,
  orange,
  ivory,
  lemon,
  mint,
} from "./kit";

function keyboard(p: T.Group) {
  const k = group(p, -0.13, -1.36, 1.64);
  k.rotation.x = -1.44;
  panel(k, plum, 0, 0, -0.07, 3.77, 1.27, 0.18, 0.15);
  panel(k, lilac, 0, 0, 0.01, 3.8, 1.3, 0.19, 0.15);
  panel(k, 0x43307d, 0, 0, 0.106, 3.58, 1.098, 0.012, 0.08);
  const rows = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1.45, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.55],
    [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
    [1.3, 1.25, 1.25, 6, 1.2, 1, 1, 1],
  ];
  rows.forEach((row, i) => {
    let u = -1.75;
    row.forEach((n, j) => {
      const color =
        i === 0 && j === 0
          ? orange
          : i === 2 && j === row.length - 1
            ? 0x7141ff
            : n === 6
              ? ivory
              : n > 1 || i === 3
                ? lavender
                : 0xe4dcff;
      const x = u + n * 0.125,
        y = 0.39 - i * 0.26;
      shell(k, color, x, y, 0.1, n * 0.25 - 0.012, 0.242, 0.04, [
        [0.001, 0, 0.35],
        [0, 0.042, 0.6],
        [0.019, 0.133],
        [0.028, 0.144],
        [0.04, 0.149],
        [0.055, 0.148],
      ]);
      if (n !== 6)
        box(
          k,
          0x77649b,
          x - 0.035,
          y + 0.025,
          0.25,
          0.044,
          0.014,
          0.003,
          0.001,
        );
      u += n * 0.25;
    });
  });
}

function desktop(p: T.Group, tex: T.CanvasTexture) {
  const body = group(p, 0, 0.4, -0.69);
  // Shell seam, pedestal, raised front moulding and inset glass.
  box(body, plum, 0, -1.72, -0.035, 3.05, 0.35, 2.16, 0.12);
  box(body, lavender, 0, -1.754, 0.025, 3.13, 0.245, 2.23, 0.098);
  shell(body, lilac, 0, 0, 0, 3.54, 3.31, 0.335, [
    [0.39, -1.45],
    [0.24, -1.44],
    [0.13, -1.39],
    [0.072, -1.29],
    [0.012, 0.77],
    [0.025, 0.819, 0.83],
    [0.044, 0.83, 0.52],
  ]);
  shell(body, plum, 0, 0, 0, 3.48, 3.25, 0.32, [
    [0, 0.823],
    [0, 0.86],
  ]);
  shell(body, lilac, 0, 0, 0, 3.56, 3.33, 0.35, [
    [0.06, 0.85, 0.67],
    [0.02, 0.86, 0.9],
    [0, 0.91],
    [0, 1.145],
    [0.012, 1.21],
    [0.055, 1.277],
    [0.115, 1.32],
    [0.19, 1.334],
    [0.25, 1.334],
  ]);
  const front = group(body, 0, 0.254, 1.334);
  shell(front, lilac, 0, 0, 0, 3.2, 2.42, 0.34, [
    [0, 0.001],
    [0.035, 0.004],
    [0.064, 0.018],
    [0.105, 0.022],
    [0.145, 0.015, 0.89],
    [0.219, -0.093, 0.54],
    [0.23, -0.112, 0.31],
  ]);
  panel(front, ink, 0, 0, 0.006, 2.936, 2.156, 0.035, 0.28);
  screen(front, 0, 0, 0.022, 2.87, 2.105, 0.28, tex);
  // Floppy slot, lit status lamp and the coloured slats on the badge.
  panel(body, 0xd2bcff, 0.793, -1.209, 1.335, 1.48, 0.147, 0.014, 0.07);
  panel(body, ink, 0.793, -1.194, 1.347, 1.45, 0.117, 0.025, 0.054);
  panel(body, mint, 0.211, -1.374, 1.339, 0.142, 0.045, 0.017, 0.02);
  const badge = group(body, -1.245, -1.195, 1.344);
  panel(badge, plum, 0, 0, 0, 0.46, 0.378, 0.023, 0.07);
  panel(badge, 0xe3d5ff, 0, 0, 0.016, 0.44, 0.36, 0.035, 0.066);
  [orange, lemon, mint, 0x7550fa].forEach(
    (c, i) =>
      (panel(
        badge,
        c,
        (i - 1.5) * 0.078,
        0,
        0.037,
        0.075,
        0.215,
        0.009,
        0.025,
      ).rotation.z = -0.31),
  );
  for (let i = 0; i < 7; i++)
    panel(
      body,
      plum,
      -0.798 + i * 0.083,
      -1.205,
      1.337,
      0.042,
      0.285,
      0.021,
      0.019,
    );
  for (const side of [-1, 1]) {
    const g = group(body, side * 1.765, 0, 0);
    g.rotation.y = (Math.PI / 2) * side;
    g.rotation.x = 0.028;
    for (let i = 0; i < 13; i++) {
      const u = side * (i * 0.12 - 0.46);
      panel(g, 0xd4bfff, u, 1.009, 0.001, 0.079, 0.678, 0.012, 0.036);
      panel(g, 0x493080, u, 1.028, 0.009, 0.068, 0.653, 0.017, 0.032);
    }
    for (let i = 0; i < 4; i++)
      panel(
        g,
        plum,
        side * 0.297,
        -1.31 + i * 0.104,
        0.005,
        1.61,
        0.049,
        0.016,
        0.02,
      );
  }
  for (let i = 0; i < 12; i++)
    box(body, plum, 0, -0.95 + i * 0.115, -1.45, 2.36, 0.052, 0.017, 0.008);
  keyboard(p);
  cable(
    p,
    lavender,
    0.041,
    [1.35, -1.24, -1.65],
    [2.35, -1.26, -1.85],
    [2.81, -1.2, -1.25],
    [2.34, -1.2, -0.32],
    [2.29, -1.21, 0.35],
    [2.52, -1.22, 1.23],
  );
  const mouse = group(p, 2.52, -1.31, 1.59);
  mouse.rotation.set(-1.5, 0.05, -0.08);
  panel(mouse, plum, 0, 0, -0.06, 0.684, 1.075, 0.246, 0.31, 0.113);
  shell(mouse, lilac, 0, 0, 0, 0.7, 1.1, 0.345, [
    [0.01, -0.08, 0.75],
    [0, -0.036],
    [0.021, 0.074],
    [0.054, 0.135],
    [0.135, 0.18],
    [0.22, 0.198],
  ]);
  panel(mouse, plum, 0, 0.275, 0.178, 0.077, 0.213, 0.062, 0.035);
}

function pocket(p: T.Group, tex: T.CanvasTexture) {
  const g = group(p);
  g.rotation.z = -0.16;
  panel(g, 0x8954dc, 0, 0, -0.184, 3.09, 4.59, 0.41, 0.32, 0.116);
  panel(g, plum, 0, 0, 0.022, 3.06, 4.56, 0.06, 0.31);
  panel(g, 0xff99be, 0, 0, 0.241, 3.12, 4.62, 0.406, 0.32, 0.117);
  panel(g, ink, 0, 0.84, 0.45, 2.71, 2.32, 0.102, 0.214);
  screen(g, 0, 0.84, 0.503, 2.22, 1.82, 0.137, tex);
  disc(g, orange, -1.23, 1.25, 0.502, 0.058, 0.02);
  for (let i = 0; i < 5; i++)
    box(g, plum, -1.13 + i * 0.117, 2.303, 0.215, 0.068, 0.014, 0.225, 0.006);
  const pad = group(g, -0.825, -1.04, 0.55);
  panel(pad, plum, 0, 0, -0.096, 1.184, 1.184, 0.042, 0.592);
  for (let i = 0; i < 4; i++) {
    const arm = group(pad);
    arm.rotation.z = (i * Math.PI) / 2;
    box(arm, ink, 0, 0.294, 0, 0.341, 0.44, 0.199, 0.052);
    panel(arm, 0x554879, 0, 0.365, 0.1, 0.14, 0.038, 0.009, 0.017);
  }
  box(pad, ink, 0, 0, 0, 0.38, 0.38, 0.2, 0.042);
  disc(pad, 0x17131c, 0, 0, 0.099, 0.112, 0.008);
  for (let i = 0; i < 2; i++) {
    const x = 0.568 + i * 0.61,
      y = -1.14 + i * 0.32;
    panel(g, plum, x, y, 0.46, 0.625, 0.625, 0.073, 0.312);
    button(g, i ? orange : lemon, x, y, 0.5, 0.248);
    panel(
      g,
      ink,
      -0.285 + 0.398 * i,
      -1.845,
      0.468,
      0.313,
      0.126,
      0.104,
      0.063,
    ).rotation.z = 0.3;
  }
  for (let i = 0; i < 5; i++)
    panel(
      g,
      plum,
      0.656 + i * 0.14,
      -1.953 + i * 0.046,
      0.448,
      0.067,
      0.393,
      0.016,
      0.032,
    ).rotation.z = 0.32;
  panel(g, lilac, 0, -0.35, -0.39, 2.315, 2.9, 0.1, 0.142);
  for (let i = 0; i < 3; i++)
    box(g, plum, 0, -1.26 + i * 0.096, -0.445, 0.948, 0.046, 0.018);
}

function instant(p: T.Group, tex: T.CanvasTexture) {
  const g = group(p, 0, -0.07, -0.35);
  g.rotation.z = 0.2;
  const peach = 0xff9c61;
  panel(g, peach, 0, 0, -0.25, 4.62, 3.26, 1.13, 0.53, 0.23);
  panel(g, ink, 0, 0, 0.32, 4.54, 3.19, 0.08, 0.53);
  panel(g, ivory, 0, 0, 0.59, 4.64, 3.28, 0.532, 0.51, 0.177);
  panel(g, peach, 0, -1.07, 0.833, 4.56, 0.951, 0.28, 0.335, 0.129);
  panel(g, ink, 0, -1.211, 0.972, 3.77, 0.142, 0.022, 0.069);
  for (let i = 0; i < 4; i++)
    box(
      g,
      [orange, lemon, mint, lavender][i],
      -0.27 + i * 0.18,
      -0.725,
      0.98,
      0.182,
      0.53,
      0.018,
      0.006,
    );
  const lens = group(g, 0.168, 0.23, 0.87);
  for (const [color, r, z] of [
    [plum, 1.16, 0.039],
    [lavender, 1.102, 0.16],
    [ink, 1.026, 0.33],
    [0x574b79, 0.913, 0.46],
    [0x130f23, 0.84, 0.518],
    [0x574377, 0.706, 0.57],
    [ink, 0.66, 0.61],
  ]) {
    panel(lens, color, 0, 0, z, r * 2, r * 2, 0.162, r, 0.063);
  }
  screen(lens, 0, 0, 0.686, 1.19, 1.19, 0.595, tex);
  for (let i = 0; i < 55; i++) {
    const notch = group(lens);
    notch.rotation.z = (2 * Math.PI * i) / 55;
    box(notch, 0x473767, 0, 1.026, 0.33, 0.03, 0.038, 0.113, 0.013);
  }
  panel(g, ink, -1.52, 1.043, 0.86, 0.917, 0.516, 0.1, 0.11);
  panel(g, ivory, -1.52, 1.043, 0.92, 0.824, 0.412, 0.046, 0.087);
  for (let i = 0; i < 10; i++)
    box(g, 0xffd9a4, -1.863 + 0.076 * i, 1.043, 0.948, 0.038, 0.329, 0.024);
  panel(g, ink, 1.737, 1.035, 0.88, 0.637, 0.574, 0.12, 0.127);
  panel(g, plum, 1.737, 1.035, 0.95, 0.48, 0.423, 0.04, 0.09);
  disc(g, ink, 1.737, 1.035, 0.98, 0.16, 0.03);
  button(g, orange, -1.569, 0.093, 0.906, 0.29);
  button(g, lemon, 1.775, 0.121, 0.87, 0.116);
  const shutter = group(g, -1.48, 1.608, 0.16);
  shutter.rotation.x = -Math.PI / 2;
  disc(shutter, ink, 0, 0, 0, 0.33, 0.13);
  panel(shutter, orange, 0, 0, 0.104, 0.586, 0.586, 0.18, 0.293);
  panel(g, ink, 0, 0, -0.831, 3.482, 2.534, 0.14, 0.197);
  const back = group(g, 0, 0, -0.91);
  back.rotation.y = Math.PI;
  screen(back, 0, 0, 0, 3.172, 2.27, 0.104, tex);
}

function stereo(p: T.Group, tex: T.CanvasTexture) {
  const g = group(p, 0, -0.36, 0);
  const teal = 0x77e9ce;
  panel(g, plum, 0, 0, -0.23, 5.24, 3.09, 1.208, 0.347, 0.168);
  panel(g, teal, 0, 0, 0.53, 5.28, 3.11, 0.504, 0.344, 0.124);
  box(g, ink, 0, 2.34, 0, 4.04, 0.28, 0.31, 0.112);
  panel(g, ink, 0, 0.99, 0.782, 4.756, 0.719, 0.087, 0.155);
  screen(g, 0, 0.99, 0.834, 3.034, 0.484, 0.088, tex);
  for (const m of [-1, 1]) {
    box(g, ink, m * 1.88, 1.897, 0, 0.28, 1.004, 0.31, 0.114);
    box(g, lilac, m * 1.88, 1.579, 0, 0.409, 0.198, 0.45, 0.056);
    button(g, m === 1 ? orange : ivory, m * 1.927, 0.99, 0.844, 0.246);
    const s = group(g, m * 1.468, -0.436, 0.787);
    for (const [color, r, z] of [
      [plum, 0.984, 0.024],
      [lilac, 0.935, 0.111],
      [ink, 0.842, 0.168],
      [0x4e4461, 0.749, 0.22],
      [ink, 0.65, 0.246],
      [plum, 0.463, 0.29],
      [lavender, 0.324, 0.352],
    ]) {
      panel(s, color, 0, 0, z, 2 * r, 2 * r, 0.107, r);
    }
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (i * Math.PI) / 2;
      disc(
        s,
        ink,
        0.883 * Math.cos(a),
        0.883 * Math.sin(a),
        0.167,
        0.036,
        0.017,
      );
    }
  }
  panel(g, ink, 0, -0.44, 0.806, 0.899, 1.684, 0.102, 0.109);
  for (let j = 0; j < 3; j++)
    panel(
      g,
      [lavender, lemon, orange][j],
      0,
      0.135 - 0.27 * j,
      0.893,
      0.656,
      0.174,
      0.152,
      0.035,
    );
  for (let j = 0; j < 4; j++)
    panel(g, teal, 0, -0.754 - j * 0.104, 0.858, 0.532, 0.041, 0.041, 0.02);
  for (let j = 0; j < 6; j++)
    box(
      g,
      j === 5 ? orange : ivory,
      -0.856 + j * 0.333,
      1.608,
      0.312,
      0.292,
      0.181,
      0.426,
      0.042,
    );
  for (let j = 0; j < 9; j++)
    box(g, ink, 0, -1.005 + j * 0.181, -0.838, 3.4, 0.073, 0.013);
}

function phone(p: T.Group, tex: T.CanvasTexture) {
  const g = group(p, 0, 0, -0.36);
  g.rotation.z = 0.23;
  panel(g, plum, 0, 0, -0.02, 3.94, 4.14, 1.04, 0.52, 0.23);
  panel(g, lilac, 0, 0, 0.5, 4, 4.2, 0.51, 0.55, 0.206);
  panel(g, plum, 0.69, 1.21, 0.755, 2.124, 0.936, 0.094, 0.161);
  screen(g, 0.69, 1.21, 0.804, 1.991, 0.81, 0.106, tex);
  for (let i = 0; i < 12; i++) {
    const x = 0.69 + ((i % 3) - 1) * 0.707,
      y = 0.298 - Math.floor(i / 3) * 0.59;
    panel(g, plum, x, y, 0.763, 0.663, 0.549, 0.053, 0.164);
    panel(
      g,
      i === 11 ? orange : i === 9 ? mint : ivory,
      x,
      y,
      0.878,
      0.595,
      0.481,
      0.231,
      0.15,
      0.068,
    );
    disc(g, plum, x, y, 1, 0.057, 0.018);
  }
  const receiver = group(g, -1.136, 0.032, 0.866);
  panel(receiver, lavender, 0, 0, 0.356, 0.822, 3.22, 0.662, 0.32, 0.185);
  for (const m of [-1, 1]) {
    panel(
      receiver,
      lavender,
      0,
      m * 1.416,
      0.295,
      1.331,
      1.284,
      0.935,
      0.48,
      0.27,
    );
    panel(
      receiver,
      plum,
      0,
      m * 1.416,
      -0.122,
      1.229,
      1.165,
      0.219,
      0.453,
      0.105,
    );
    for (let i = 0; i < 4; i++)
      panel(
        receiver,
        plum,
        0,
        m * 1.416 + 0.136 * (i - 1.5),
        0.759,
        0.781,
        0.054,
        0.019,
        0.027,
      );
  }
  const spiral: [number, number, number][] = [
    [-1.75, 1.406, 1.16],
    [-2.28, 1.75, 1.13],
  ];
  for (let i = 0; i < 145; i++) {
    const theta = (i * Math.PI) / 6;
    spiral.push([
      -2.586 + 0.186 * Math.cos(theta),
      1.51 - i * 0.022,
      0.772 + 0.185 * Math.sin(theta),
    ]);
  }
  cable(g, plum, 0.065, ...spiral, [-2.32, -1.956, 0.56], [-1.71, -1.508, 0]);
}

const models = [desktop, pocket, instant, stereo, phone];
export function build(index: number, tex: T.CanvasTexture) {
  const root = new T.Group();
  models[index](root, tex);
  batch(root);
  return root;
}
