# Design

## Context

Bruno stores request metadata, response metadata, and response bodies using file references. The Runner's preview reads those references through the Electron Runner exchange service and applies the user's configurable preview limit. Desktop export still asks for the previous `request` and `response` columns, and its fallback looks for those same fields on a result that now exposes file references and data.

## Goals

- Connect desktop report export to the same exchange storage and decoding used by the current Runner.
- Keep preview and export size policies at their respective entry points. Preserve the shared HTML output contract, including the existing CLI metadata behavior.
- Keep the change local to desktop export and its dependency on the exchange reader. The existing portable build target packages the result.

## Decisions

1. **Share exchange reading and decoding.** In the Runner exchange service, reuse the existing mapping from the current SQLite result to request metadata, response metadata, and body data. Keep `readRunnerExchange` and its preview-limit behavior available to existing callers. Give export access to the shared read path with export-specific body handling. A second SQL and decoding path in the exporter would duplicate file-store behavior for inline and disk-backed payloads.
2. **Enrich each result by its execution request UID before generating HTML.** Keep the result order, grouping, tests, assertions, and error or skipped status already provided by the Runner. Stored HTTP fields take precedence when present. Use the existing result fields as the fallback where exchange data is unavailable. Remove the obsolete export-only query after the exporter migrates to the current read path.
3. **Apply the export policy before passing results to the shared generator.** A checked option uses the selected threshold, which defaults to 1024 KB, and preserves the notice with the original size. An unchecked option includes the full response according to the shared generator's existing handling of its data types. The preview retains its download-only behavior for responses above its configured limit. Keep the common generator and CLI reporter as the compatibility baseline for rendering, CLI version, and duration metadata.

## Risks / Trade-offs

- Responses that move between inline and disk-backed storage can exercise different read paths. Cover both with the current storage schema in the export regression tests.
- Body truncation can split multibyte text. Test the configured byte limit and preserve valid text at the cut point.
- Reading complete bodies for export can increase memory use. Avoid unbounded concurrent body reads and keep the full-body export option under the user's control.

## Rollout

Build with the existing Windows x64 portable target and verify the report with a fresh collection run. The change uses the existing Runner schema and portable packaging workflow.
