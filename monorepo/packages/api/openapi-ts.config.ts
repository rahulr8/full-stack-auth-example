/**
 * This file is intended to set all configs for OpenAPI Codegen
 * DO NOT edit any files in the `generated` folder directly - it is generated using these settings
 */

import { defineConfig } from "@hey-api/openapi-ts";

export default defineConfig({
  input: "http://localhost:8000/openapi.json",
  output: "generated",
  plugins: [
    {
      name: "@hey-api/client-next",
      runtimeConfigPath: "./hey-api.ts",
    },
    {
      name: "@tanstack/react-query",
    },
  ],
});
