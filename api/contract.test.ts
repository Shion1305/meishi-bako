import directory from "../apps/api/internal/preview/directory.json";
import type { operations } from "../apps/web/src/lib/schema";

type Preview = operations["getPreview"]["responses"][200]["content"]["application/json"];

// Go embeds this exact fixture. Fail CI on drift between the payload and OpenAPI.
directory satisfies Preview;
