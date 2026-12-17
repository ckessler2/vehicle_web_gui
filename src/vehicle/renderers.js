// Ways to show a counterexample or witness variable, like vehicle_gui's renderers. Each takes the
// value from results.js ({ name, raw, text, dims, values }) and returns an element. "picture" is
// offered for image-shaped tensors: height × width, with 1 or 3 colour channels first or last.

/** { height, width, channels, channelsFirst } if the shape looks like an image, else null. */
export function imageShape(dims) {
  const big = (n) => n >= 4;
  if (dims.length === 2 && big(dims[0]) && big(dims[1])) return { height: dims[0], width: dims[1], channels: 1, channelsFirst: false };
  if (dims.length !== 3) return null;
  const [a, b, c] = dims;
  if ((a === 1 || a === 3) && big(b) && big(c)) return { height: b, width: c, channels: a, channelsFirst: true };
  if ((c === 1 || c === 3) && big(a) && big(b)) return { height: a, width: b, channels: c, channelsFirst: false };
  return null;
}

/**
 * Greyscale in [0, max(1, largest)]; blue-white-red around 0 if there are negative values (a
 * perturbation). value.signed, if given, decides instead.
 */
function picture(value) {
  const shape = imageShape(value.dims);
  const { height, width, channels, channelsFirst } = shape;
  const v = value.values;
  const finite = Array.from(v).filter(Number.isFinite);
  const low = finite.length ? finite.reduce((a, b) => Math.min(a, b)) : 0; // not Math.min(...): large images
  const high = finite.length ? finite.reduce((a, b) => Math.max(a, b)) : 0;
  const diverging = (value.signed ?? low < 0) && channels === 1;
  const scale = diverging ? Math.max(-low, high, 1e-12) : Math.max(1, high);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.className = "vw-picture";
  canvas.style.width = `${Math.max(96, Math.min(224, width * 4))}px`;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", `${value.name} as a ${width}×${height} picture`);
  const context = canvas.getContext("2d");
  const pixels = context.createImageData(width, height);
  const at = (row, col, ch) => v[channelsFirst ? (ch * height + row) * width + col : (row * width + col) * channels + ch];
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      let rgb;
      if (diverging) {
        const t = Math.max(-1, Math.min(1, at(row, col, 0) / scale));
        const fade = Math.round(255 * (1 - Math.abs(t)));
        rgb = t >= 0 ? [255, fade, fade] : [fade, fade, 255];
      } else {
        const level = (ch) => Math.round(255 * Math.max(0, Math.min(1, at(row, col, ch) / scale)));
        rgb = channels === 3 ? [level(0), level(1), level(2)] : Array(3).fill(level(0));
      }
      pixels.data.set([...rgb, 255], (row * width + col) * 4);
    }
  }
  context.putImageData(pixels, 0, 0);
  const figure = document.createElement("figure");
  figure.className = "vw-figure";
  const caption = document.createElement("figcaption");
  const round = (x) => Number(x.toPrecision(3));
  caption.textContent = `${value.name}: ${width}×${height}${channels === 3 ? " RGB" : ""}, ${round(low)} to ${round(high)}${diverging ? " (red > 0, blue < 0)" : ""}`;
  figure.append(canvas, caption);
  return figure;
}

function values(value) {
  const pre = document.createElement("pre");
  pre.className = "mono vw-value";
  pre.textContent = `${value.name} = ${value.text === value.raw ? value.text : value.raw}`;
  return pre;
}

export const RENDERERS = { picture: { label: "Picture", draw: picture }, values: { label: "Values", draw: values } };

/**
 * A counterexample beside the dataset entry it was found for, or null if that would mislead (colour
 * images, values that are not numbers). How the specification combines the two is not known here,
 * so nothing is rebuilt: a perturbation (closer to zero than to the entry) is shown as it is, next
 * to the entry; a whole input is shown with its difference from the entry. `source` says which entry.
 */
export function comparison(value, original, source) {
  const v = value.values;
  if (imageShape(value.dims)?.channels !== 1 || ![...v, ...original].every(Number.isFinite)) return null;
  const norm = (f) => v.reduce((sum, _, i) => sum + f(i) ** 2, 0);
  const perturbation = norm((i) => v[i]) < norm((i) => v[i] - original[i]);
  const difference = perturbation ? v : v.map((x, i) => x - original[i]);
  const largest = Number(difference.reduce((m, x) => Math.max(m, Math.abs(x)), 0).toPrecision(2));
  const panels = perturbation
    ? [[source, original, false], [value.name, v, true]]
    : [[source, original, false], [value.name, v, false], ["difference", difference, true]];
  const strip = document.createElement("div");
  strip.className = "vw-compare";
  for (const [name, values, signed] of panels) strip.append(picture({ name, dims: value.dims, values: Float64Array.from(values), signed }));
  strip.dataset.key = perturbation
    ? `Dataset entry · ${value.name} (red positive, blue negative; at most ${largest})`
    : `Dataset entry · ${value.name} · difference (red higher, blue lower; at most ${largest})`;
  return strip;
}

/** The renderers that suit a value, best first. */
export const renderersFor = (value) => (imageShape(value.dims ?? []) ? ["picture", "values"] : ["values"]);
