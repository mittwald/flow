import type { Transform } from "sucrase";
import { transform as _transform } from "sucrase";

const defaultTransforms: Transform[] = ["jsx", "imports"];

interface Options {
  transforms?: Transform[];
}

export default function transform(opts: Options = {}) {
  const transforms = Array.isArray(opts.transforms)
    ? opts.transforms.filter(Boolean)
    : defaultTransforms;

  return (code: string) =>
    _transform(code, { transforms, production: true }).code;
}
