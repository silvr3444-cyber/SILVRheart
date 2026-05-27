---
name: Orval codegen index patch
description: Orval regenerates lib/api-zod/src/index.ts with a reference to ./generated/types even when the schemas option is removed, causing TS2308 duplicate exports. Fix is a post-codegen shell echo in the codegen npm script.
---

## The rule

After running orval, always overwrite `lib/api-zod/src/index.ts` with only the single api export.

The codegen script in `lib/api-spec/package.json` must be:
```
orval --config ./orval.config.ts && echo "export * from './generated/api';" > ../api-zod/src/index.ts && pnpm -w run typecheck:libs
```

**Why:** Orval's cleaning step wipes and regenerates `lib/api-zod/src/index.ts` with two exports: `./generated/api` and `./generated/types`. Removing the `schemas` orval config option stops generating the `types/` directory but does NOT stop orval from writing the `types` barrel into the index — it still generates the index with the stale reference, causing TS2308 (duplicate identifiers).

**How to apply:** Any time codegen is run or the orval config is touched, verify the post-echo step is in the script. Do not manually edit `lib/api-zod/src/index.ts` — it will be overwritten on the next codegen run.
