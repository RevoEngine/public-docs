#!/usr/bin/env node

import { existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const referenceRoot = join(root, 'low-code', 'reference');
const snapshot = join(referenceRoot, 'source', 'api.public.d.ts');
const surfaces = [
  ['vault', 'Vault reference', 'Unified instance and user Secret lifecycle, revision values and OAuth integration management.'],
  ['instance', 'Instance query reference', 'Structured reads across platform resources and tenant tables or views, plus raw read-only SQL.'],
  ['serviceAccount', 'Service Account reference', 'Service Account lifecycle, management ACLs, execution memberships, and immutable API-key rotation.'],
  ['api', 'api reference', 'Execution, platform, Database, HTTP, automation, and compatibility methods.'],
  ['storage', 'storage reference', 'Explorer Storage folders, objects, sessions, downloads, retention, and lifecycle methods.'],
  ['transport', 'SFTP transport reference', 'Storage-backed SFTP import, export, and remote file operations with Secret-backed connections.'],
  ['agent', 'agent reference', 'Durable Agent, inbox, run, plugin, and Assistant-thread methods.'],
  ['sse', 'SSE response reference', 'Text and JSON events, comments, event IDs, reconnect hints, and remaining execution time.'],
  ['util', 'util reference', 'Validation, timing, identifiers, encoding, hashing, signatures, JWT, and crypto helpers.'],
];

export const LOW_CODE_REFERENCE_GLOBALS = surfaces.map(([global]) => global);

function replaceMethodDocumentation(source, methodName, documentation) {
  const signatureStart = source.indexOf(`static ${methodName}`);
  if (signatureStart === -1) return source;
  const docsStart = source.lastIndexOf('/**', signatureStart);
  const docsEnd = source.indexOf('*/', docsStart);
  if (docsStart === -1 || docsEnd === -1 || docsEnd > signatureStart) return source;
  if (/@deprecated\b/i.test(source.slice(docsStart, docsEnd))) return source;
  const formatted = documentation
    .trim()
    .split('\n')
    .map((line) => ` *${line ? ` ${line}` : ''}`)
    .join('\n');
  return `${source.slice(0, docsStart)}/**\n${formatted}\n */${source.slice(docsEnd + 2)}`;
}

function publicMethodContract(source) {
  const classes = surfaces
    .filter(([global]) => source.includes(`declare class ${global} {`))
    .map(([global]) => {
    const declarations = methods(source, global).map((method) => {
      const documentation = `/**${method.docs}*/`
        .split('\n')
        .map((line) => `  ${line}`)
        .join('\n');
      const signature = method.signature
        .split('\n')
        .map((line) => `  ${line}`)
        .join('\n');
      return `${method.inherited ? '' : `${documentation}\n`}${signature}`;
    });
    return `declare class ${global} {\n${declarations.join('\n\n')}\n}`;
    });

  return `/**\n * Generated public low-code method contract used by the documentation reference.\n */\n${classes.join('\n\n')}\n`;
}

/**
 * The canonical declaration also feeds private editor and runtime tooling. Keep
 * its public type contract while removing build topology and replaceable
 * implementation choices before committing a documentation snapshot.
 */
export function sanitizeDeclarationSource(source) {
  let output = source
    .replace(/^\/\*\*[\s\S]*?Canonical public low-code API declarations[\s\S]*?\*\/\s*/i, '')
    .replace(/^\/\/\/\s*<reference\s+path=["'][^"']+["']\s*\/?>\s*$/gm, '')
    .replace(/The backend fetches one extra row internally to determine next-page availability\./g, 'Pagination reports whether more rows are available.')
    .replace(/Full internal query shape used by the ORM service\.\s*\n\s*\* Unlike SelectInput, this includes from\.definition metadata\./g, 'Complete structured query shape, including source definition metadata.')
    .replace(/Scalar in\/notIn arrays use one typed array parameter\. /g, '')
    .replace(/In the JavaScript isolate, large calls are automatically chunked within the execution\s*\n\s*\*\s*memory\/time budget, atomically in one transaction\. Internal transactions use the\s*\n\s*\*\s*remaining execution time; an explicit caller transaction retains its own timeout\./g, 'Low-code mutations execute atomically in one transaction within the remaining execution memory/time budget. An explicit caller transaction retains its configured timeout.')
    .replace(/Revo responses expose `revo\.sameInstance`\. The runtime compares[\s\S]*?internally; `x-revo-oid`\s*\n\s*\*\s*is returned only when `revo\.sameInstance` is true\./g, 'Revo responses expose `revo.sameInstance`. The `x-revo-oid` header is returned only when `revo.sameInstance` is true.')
    .replace(/The Swagger DTO requires/g, 'The public contract requires')
    .replace(/\n{3,}/g, '\n\n');

  output = replaceMethodDocumentation(output, 'getContext', `
Returns the current execution context.

Example:
const ctx = api.getContext();`);
  output = replaceMethodDocumentation(output, 'executeComponent', `
Executes another active component in the managed RevoEngine runtime and returns its execution result.

Notes:
- Supports CODE_JS, CODE_TS, and CUSTOM_NODEJS components.
- CODE_JS and CODE_TS run in a fresh isolated execution on the current host by default.
- Set options.executionHost to "remote" to use the separate Sandbox host.
- CUSTOM_NODEJS runs in its governed RevoEngine component environment.
- If timeoutMs is omitted, the child receives the parent execution's remaining timeout budget.
- A larger timeoutMs is clamped to that remaining budget.
- Nesting is limited to five levels across local, remote and custom component calls.
- At least 1 second of parent budget is required for remote Sandbox calls.
- Promise.all() starts independent child component executions.

Example:
const [pricing, taxes] = await Promise.all([
  api.executeComponent({ componentId: pricingComponentId, inputs: { customerId }, timeoutMs: 9000 }),
  api.executeComponent({ componentId: taxComponentId, inputs: { customerId }, timeoutMs: 9000 }),
]);`);
  output = replaceMethodDocumentation(output, 'acquireIdempotencyKey', `
Acquires a durable instance-scoped idempotency key.

Notes:
- Cache outages do not remove duplicate protection; durable storage failure rejects admission.
- Unavailable with readOnly: true; throws READ_ONLY_OPERATION_FORBIDDEN.

Example:
const first = await api.acquireIdempotencyKey('orders:123', 600, { state: 'running' });`);
  output = replaceMethodDocumentation(output, 'sftpPut', `
Streams an Explorer Storage entry directly to SFTP without loading file bytes into low-code memory.

Notes:
- Unavailable with readOnly: true; throws READ_ONLY_OPERATION_FORBIDDEN.
- Prefer { storageEntryId } for Explorer Storage files. String inputs are legacy fileIds.
- SFTP references use Explorer Storage; namespace is not part of this API.

Example:
await api.sftpPut({ storageEntryId }, '/outbound/report.csv', connection);`);
  output = replaceMethodDocumentation(output, 'sftpGet', `
Streams an SFTP file directly into Explorer Storage and returns the finalized Storage entry.

Notes:
- Unavailable with readOnly: true; throws READ_ONLY_OPERATION_FORBIDDEN.
- Use { storage: ... } to create an entry or { storageEntryId, replace: true } to replace one.
- Repeated finalization signals are idempotent.
- For text files, computeStats: 'sync' makes line statistics available immediately.

Example:
const result = await api.sftpGet({
  storage: {
    name: 'daily.csv',
    parentStorageEntryId: folderId,
    contentTypeHint: 'text/csv',
    computeStats: 'sync',
    retention: { ttlSeconds: 604800 },
  },
}, '/incoming/report.csv', connection);`);

  return publicMethodContract(output.trimStart());
}

function canonicalSource(sourceArg) {
  return [
    sourceArg,
    process.env.REVOENGINE_LOW_CODE_DECLARATIONS,
  ].filter(Boolean).find(existsSync);
}

function sourceFlagValue(argv) {
  const index = argv.indexOf('--source');
  return index === -1 ? undefined : argv[index + 1];
}

function classBody(source, className) {
  const start = source.indexOf(`declare class ${className} {`);
  if (start === -1) throw new Error(`Missing low-code global: ${className}`);
  const open = source.indexOf('{', start);
  let depth = 0;
  for (let index = open; index < source.length; index += 1) {
    if (source[index] === '{') depth += 1;
    if (source[index] === '}') {
      depth -= 1;
      if (!depth) return source.slice(open + 1, index);
    }
  }
  throw new Error(`Unclosed low-code global: ${className}`);
}

function methodEnd(body, start) {
  const depths = { parens: 0, brackets: 0, braces: 0 };
  let quote = null;
  for (let index = start; index < body.length; index += 1) {
    const char = body[index];
    if (quote) {
      if (char === quote && body[index - 1] !== '\\') quote = null;
      continue;
    }
    if (`'\"\``.includes(char)) { quote = char; continue; }
    if (char === '(') depths.parens += 1;
    if (char === ')') depths.parens -= 1;
    if (char === '[') depths.brackets += 1;
    if (char === ']') depths.brackets -= 1;
    if (char === '{') depths.braces += 1;
    if (char === '}') depths.braces -= 1;
    if (char === ';' && !depths.parens && !depths.brackets && !depths.braces) return index + 1;
  }
  throw new Error('Unclosed low-code method signature');
}

function methods(source, global) {
  const body = classBody(source, global);
  const found = [];
  const pattern = /\/\*\*([\s\S]*?)\*\/\s*static\s+([A-Za-z_$][\w$]*)(?:<[\s\S]*?>)?\s*\(/g;
  const documented = [...body.matchAll(pattern)];
  for (const [index, match] of documented.entries()) {
    const start = match.index + match[0].lastIndexOf('static');
    let end = methodEnd(body, start);
    found.push({ name: match[2], docs: match[1], signature: body.slice(start, end).trim() });
    const nextDocumented = documented[index + 1]?.index ?? body.length;
    while (end < nextDocumented) {
      const overload = /^\s*static\s+([A-Za-z_$][\w$]*)(?:<[\s\S]*?>)?\s*\(/.exec(body.slice(end, nextDocumented));
      if (!overload || overload[1] !== match[2]) break;
      const overloadStart = end + overload[0].lastIndexOf('static');
      end = methodEnd(body, overloadStart);
      found.push({ name: match[2], docs: match[1], signature: body.slice(overloadStart, end).trim(), inherited: true });
    }
  }
  return found;
}

function publicMethods(source, global) {
  return methods(source, global).filter((method) => !/@deprecated\b/i.test(method.docs));
}

function methodGroups(list) {
  const groups = new Map();
  for (const method of list) {
    const group = groups.get(method.name) ?? { name: method.name, overloads: [] };
    group.overloads.push(method);
    groups.set(method.name, group);
  }
  return [...groups.values()];
}

function clean(text) {
  return text
    .split('\n')
    .map((line) => line.replace(/^\s*\* ?/, '').trimEnd())
    .join('\n')
    .trim();
}

function methodAnchor(global, name) {
  return `${global}-${name}`;
}

function splitMethodExamples(docs) {
  const description = [];
  const examples = [];
  let current = null;
  const marker = /^\s*(?:@example(?:\s+(.+?))?|Example(?:\s*\((.+?)\))?):?\s*$/i;

  for (const line of docs.split('\n')) {
    const match = line.match(marker);
    if (match) {
      if (current) examples.push(current);
      current = { title: (match[1] || match[2] || '').trim(), lines: [] };
      continue;
    }
    if (current) current.lines.push(line);
    else description.push(line);
  }
  if (current) examples.push(current);

  return {
    description: description.join('\n').trim(),
    examples: examples
      .map(({ title, lines }) => ({ title, code: lines.join('\n').trim() }))
      .filter(({ code }) => code),
  };
}

function renderMethod(global, methodGroup) {
  const primary = [...methodGroup.overloads]
    .sort((left, right) => right.docs.length - left.docs.length)[0];
  const docs = clean(primary.docs);
  const { description, examples } = splitMethodExamples(docs);
  const alias = description.match(/^@deprecatedAlias\s+([^\n]+)/m)?.[1];
  const prose = description
    .replace(/^@deprecatedAlias[^\n]*\n?/gm, '')
    .replace(/@(?:deprecatedInMonaco|deprecatedAlias|deprecated)\b\s*/g, '')
    .replace(/\n\s*Migration:\s*[\s\S]*$/i, '')
    .split('\n')
    .filter((line) => !/\bdeprecated\b/i.test(line))
    .join('\n')
    .trim()
    .replace(/</g, '&lt;').replace(/>/g, '&gt;')
    // Declaration prose can contain unfenced object examples. Escape JSX delimiters
    // so a JSDoc note can never make the generated MDX invalid.
    .replace(/\{/g, '&#123;').replace(/\}/g, '&#125;');
  const exampleSection = examples.length
    ? `\n### ${examples.length === 1 ? 'Example' : 'Examples'}\n\n${examples.map(({ title, code }) => (
      `${title ? `#### ${title}\n\n` : ''}\`\`\`ts\n${code}\n\`\`\``
    )).join('\n\n')}\n`
    : '';
  const signatures = methodGroup.overloads.map(({ signature }) => signature).join('\n\n');
  return `<span id="${methodAnchor(global, methodGroup.name)}" aria-hidden="true"></span>\n\n## \`${global}.${methodGroup.name}()\`\n\n${prose}${alias ? `\n\n**Deprecated.** ${alias}` : ''}\n\n### ${methodGroup.overloads.length === 1 ? 'Signature' : 'Overloads'}\n\n\`\`\`ts\n${signatures}\n\`\`\`${exampleSection}`;
}

function renderSurface([global, title, description], source) {
  const list = methodGroups(publicMethods(source, global));
  const rows = list.map(({ name }) =>
    `| [\`${global}.${name}()\`](/low-code/reference/${global}/${name}) |`
  ).join('\n');
  return `---
title: ${title}
description: ${description}
icon: brackets-curly
---

${list.map(({ name }) => `<span id="${methodAnchor(global, name)}" aria-hidden="true"></span>`).join("\n")}

Choose a method below. Each method page contains its complete signatures, overloads, behavior notes and declaration-provided examples.

| ${global}: ${list.length} methods |
| --- |
${rows}

Return to [all runtime globals](/low-code/reference/index).`;
}

function renderMethodPage(global, method) {
  return `---
title: ${global}.${method.name}()
sidebarTitle: ${method.name}()
description: Public low-code contract, signatures and examples for ${global}.${method.name}.
icon: code
---

${renderMethod(global, method)}

See [all ${global} methods](/low-code/reference/${global}) or [runtime basics](/low-code/overview).
`;
}

function methodCategory(global, name) {
  if (global === 'api') {
    if (/Database/.test(name)) return 'Database';
    if (/Cache/.test(name)) return 'Cache';
    if (/Idempotency|concurrency|Concurrency|rateLimit|RateLimit/.test(name)) return 'Coordination';
    if (/Jobs?|Webhooks?|Automation|^trigger/.test(name)) return 'Automation';
    if (name === 'httpCall') return 'HTTP';
    if (/Instance|publishMessage/.test(name)) return 'Platform';
    return 'Execution context';
  }
  if (global === 'agent') {
    if (/Inbox/.test(name)) return 'Inbox';
    if (/Run/.test(name)) return 'Runs';
    if (/Plugin/.test(name)) return 'Plugins';
    if (/Thread|Message|Response|Action/.test(name)) return 'Assistant conversations';
    return 'Agent definitions';
  }
  if (global === 'util') {
    if (/^(aes|rsa|jwt|hmac|verifyHmac|otp|timingSafe)/.test(name)) return 'Cryptography';
    if (/hash|Hash|^sha|^md5/.test(name)) return 'Hashing';
    if (/Base64|base64/.test(name)) return 'Encoding';
    return 'Validation and utilities';
  }
  if (global === 'storage') {
    if (/Upload|uploadPart/.test(name)) return 'Upload sessions';
    if (/Folder|Entry|explore/.test(name)) return 'Files and folders';
    return 'Read and write content';
  }
  return null;
}

export function referenceNavigation(source) {
  return {
    group: 'Low-code method reference',
    pages: [
      'low-code/reference/index',
      ...surfaces.map(([global]) => {
        const categories = new Map();
        for (const { name } of methodGroups(publicMethods(source, global))) {
          const category = methodCategory(global, name);
          if (!categories.has(category)) categories.set(category, []);
          categories.get(category).push(`low-code/reference/${global}/${name}`);
        }
        return { group: global, pages: [`low-code/reference/${global}`,
          ...[...categories].flatMap(([category, pages]) => category ? [{ group: category, pages }] : pages)],
        };
      }),
    ],
  };
}

export function referenceFiles(source) {
  return [...expected(source).keys()];
}

function renderIndex(source) {
  const rows = surfaces.map((surface) => `| [\`${surface[0]}\`](/low-code/reference/${surface[0]}) | ${methodGroups(publicMethods(source, surface[0])).length} | ${surface[2]} |`).join('\n');
  return `---
title: Low-code runtime reference
description: Generated, searchable reference for every public global and method available in the Monaco editor.
icon: book-open
---

The low-code runtime is an isolated execution environment, not Node.js or a browser. This reference is generated from the same canonical declaration source used to create Monaco editor types. It contains only supported public methods, with their current signature, behavior notes, and declaration-provided usage example.

<Tip>
  Search this documentation for an exact method, for example \`api.httpCall\`, \`storage.putObject\`, \`transport.sftpImport\`, \`agent.startRun\`, or \`util.validate\`.
</Tip>

| Global | Methods | Use it for |
| --- | ---: | --- |
${rows}

## Runtime globals

- \`api\` is the main execution and platform surface. Only active methods are published.
- \`storage\` is the canonical Explorer Storage surface for files and objects.
- \`transport\` owns Storage-only protocol adapters. Its SFTP methods resolve connection details from an active Secret reference, so credentials never enter low-code source.
- \`agent\` owns Agent, inbox, run, plugin, and Assistant lifecycle operations. Availability depends on instance policy.
- \`util\` owns validation and security helpers, including hashing, cryptography, encoding, and identifiers.
- Active library declarations are resolved through \`lib.LibraryName.ElementKey.X\`, or \`lib.LibraryName.X\` for exports from the permanent @default element (initially documentation only), where \`X\` is an explicitly exported function, class, constant, or other public symbol. \`inject()\` reads an earlier element in the same ordered component.

Each method is published on its own page; overloads stay together.`;
}

function expected(source) {
  return new Map([
    [join(referenceRoot, 'index.mdx'), renderIndex(source)],
    ...surfaces.flatMap((surface) => [
      [join(referenceRoot, `${surface[0]}.mdx`), renderSurface(surface, source)],
      ...methodGroups(publicMethods(source, surface[0])).map(method => [
        join(referenceRoot, surface[0], `${method.name}.mdx`), renderMethodPage(surface[0], method),
      ]),
    ]),
  ]);
}

export function run(argv = process.argv.slice(2)) {
  const args = new Set(argv);
  const source = canonicalSource(sourceFlagValue(argv));
  if (args.has('--require-source') && !source) {
    throw new Error('Canonical low-code declaration is required but was not found. Pass --source or set REVOENGINE_LOW_CODE_DECLARATIONS.');
  }
  if (args.has('--sync')) {
    if (!source) throw new Error('No canonical low-code declaration found. Pass --source or set REVOENGINE_LOW_CODE_DECLARATIONS.');
    mkdirSync(dirname(snapshot), { recursive: true });
    writeFileSync(snapshot, sanitizeDeclarationSource(readFileSync(source, 'utf8')));
  }
  if (!existsSync(snapshot)) throw new Error('Missing declaration snapshot. Run npm run sync:low-code-reference.');

  let stale = false;
  if (args.has('--check')) {
    if (source && readFileSync(snapshot, 'utf8') !== sanitizeDeclarationSource(readFileSync(source, 'utf8'))) {
      console.error(`Stale declaration snapshot: ${snapshot}. Run npm run sync:low-code-reference.`);
      stale = true;
    }
  }
  const declaration = readFileSync(snapshot, 'utf8');
  const outputs = expected(declaration);
  // Only these namespace folders are generator-owned. Never remove authored guides.
  for (const [global] of surfaces) {
    const directory = join(referenceRoot, global);
    if (!existsSync(directory)) continue;
    for (const name of readdirSync(directory).filter(name => name.endsWith('.mdx'))) {
      const file = join(directory, name);
      if (outputs.has(file)) continue;
      if (args.has('--check')) { console.error(`Obsolete generated method page: ${file}`); stale = true; }
      else unlinkSync(file);
    }
  }
  const navigationPath = join(root, 'docs.json');
  const config = JSON.parse(readFileSync(navigationPath, 'utf8'));
  const expectedNavigation = referenceNavigation(declaration);
  const matches = config.navigation.tabs.flatMap(tab => tab.groups ?? [])
    .filter(group => group.group === expectedNavigation.group);
  if (matches.length !== 1) throw new Error('Expected one Low-code method reference navigation group.');
  if (JSON.stringify(matches[0]) !== JSON.stringify(expectedNavigation)) {
    if (args.has('--check')) { console.error('Stale generated low-code navigation.'); stale = true; }
    else {
      Object.keys(matches[0]).forEach(key => delete matches[0][key]);
      Object.assign(matches[0], expectedNavigation);
      writeFileSync(navigationPath, JSON.stringify(config, null, 2) + '\n');
    }
  }
  for (const [file, content] of outputs) {
    if (args.has('--check')) {
      if (!existsSync(file) || readFileSync(file, 'utf8') !== content) { console.error(`Stale generated reference: ${file}`); stale = true; }
    } else {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, content);
    }
  }
  if (stale) process.exitCode = 1;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isMain) {
  try {
    run();
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
