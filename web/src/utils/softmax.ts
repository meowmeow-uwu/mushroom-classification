/**
 * Numerically stable Softmax activation function
 */
export function softmax(logits: Float32Array | number[]): number[] {
  const arr = Array.from(logits);
  const maxLogit = Math.max(...arr);
  const exps = arr.map((x) => Math.exp(x - maxLogit));
  const sumExps = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / (sumExps || 1));
}
