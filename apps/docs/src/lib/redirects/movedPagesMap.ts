/**
 * The `$flow_docs_moved` map of `nginx.conf`, read into JavaScript so CI can
 * check it without running nginx.
 *
 * Only what the map uses is supported: exact keys, `~` and `~*` regex keys and
 * values that reference the regex captures (`$name`, `${name}`, `$1`). PCRE and
 * JavaScript agree on that subset. Anything else throws, so the check never
 * passes on a map it misread.
 */

const mapHeader = /^\s*map\s+\$flow_docs_page\s+\$flow_docs_moved\s*\{\s*$/;

interface MapEntry {
  key: string;
  value: string;
  regex?: RegExp;
}

export interface MovedPagesMap {
  /**
   * The map's value for a page path — a successor path or `gone` — or
   * `undefined` when no entry matches (nginx then serves the path as is).
   */
  resolve(pagePath: string): string | undefined;
}

const unquote = (token: string): string =>
  /^(["']).*\1$/.test(token) ? token.slice(1, -1) : token;

const tokenize = (line: string, lineNumber: number): [string, string] => {
  const match = /^("[^"]*"|'[^']*'|\S+)\s+("[^"]*"|'[^']*'|\S+?)\s*;$/.exec(
    line,
  );
  if (!match) {
    throw new Error(
      `nginx.conf:${lineNumber}: cannot read the map entry "${line}"`,
    );
  }
  return [unquote(match[1] ?? ""), unquote(match[2] ?? "")];
};

const substitute = (
  value: string,
  match: RegExpExecArray,
  key: string,
): string =>
  value.replace(
    /\$(?:\{(\w+)\}|(\w+))/g,
    (_, braced: string | undefined, bare: string | undefined) => {
      const name = braced ?? bare ?? "";
      if (/^\d+$/.test(name)) {
        return match[Number(name)] ?? "";
      }
      if (!match.groups || !(name in match.groups)) {
        throw new Error(
          `nginx.conf: the value of "${key}" uses $${name}, which its regex does not capture`,
        );
      }
      return match.groups[name] ?? "";
    },
  );

export const parseMovedPagesMap = (nginxConf: string): MovedPagesMap => {
  const lines = nginxConf.split("\n");
  const start = lines.findIndex((line) => mapHeader.test(line));
  if (start === -1) {
    throw new Error(
      "nginx.conf has no `map $flow_docs_page $flow_docs_moved { … }` block",
    );
  }

  const entries: MapEntry[] = [];
  let closed = false;

  for (let i = start + 1; i < lines.length; i++) {
    const line = (lines[i] ?? "").trim();
    if (line === "}") {
      closed = true;
      break;
    }
    if (line === "" || line.startsWith("#")) {
      continue;
    }

    const [key, value] = tokenize(line, i + 1);
    if (key === "include") {
      throw new Error(`nginx.conf:${i + 1}: \`${key}\` is not supported here`);
    }
    if (key === "default") {
      continue;
    }

    if (key.startsWith("~*")) {
      entries.push({ key, value, regex: new RegExp(key.slice(2), "i") });
    } else if (key.startsWith("~")) {
      entries.push({ key, value, regex: new RegExp(key.slice(1)) });
    } else {
      entries.push({ key: key.replace(/^\\/, ""), value });
    }
  }

  if (!closed) {
    throw new Error("nginx.conf: the `$flow_docs_moved` map is never closed");
  }

  const exact = new Map(
    entries.filter((e) => !e.regex).map((e) => [e.key, e.value]),
  );
  const regexes = entries.flatMap(({ key, value, regex }) =>
    regex ? [{ key, value, regex }] : [],
  );

  return {
    // Like nginx: exact keys first, then the regexes in the order written.
    resolve(pagePath) {
      const exactValue = exact.get(pagePath);
      if (exactValue !== undefined) {
        return exactValue;
      }
      for (const entry of regexes) {
        const match = entry.regex.exec(pagePath);
        if (match) {
          return substitute(entry.value, match, entry.key);
        }
      }
      return undefined;
    },
  };
};
