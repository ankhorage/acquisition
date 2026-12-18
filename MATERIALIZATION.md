# Materialization record

This standalone Expo project was rematerialized from the published
`business_productivity/acquisition` template.

- Template: `@ankhorage/templates@13.5.28`
- Immutable revision: `acquisition-template-10925c1fc7fba53c`
- Manifest SHA-256:
  `10925c1fc7fba53c7b5f9defbf38f8ecf8eeff25595117ed6b61719d46d2c0ec`
- Materializer: `@ankhorage/projects@1.3.0`
- Navigator: `@ankhorage/navigator@3.10.13`
- Generated-app metadata owner: `@ankhorage/expo-runtime@10.2.9`
- Runtime bindings: `@ankhorage/runtime@^6.4.4`
- UI bindings: `@ankhorage/zora@^33.1.4`

`ankh.project-revision.json` is the machine-readable revision identity.
`MATERIALIZATION_FILES.txt` is the complete repository file list. The project
contains no Vault credentials or other secrets; credential references (Zefix,
database) are resolved only by the trusted host at runtime.

## Validate locally

```sh
bun install --frozen-lockfile
ankh devtools sync .
CI=1 EXPO_NO_TELEMETRY=1 npx expo export --platform web
```
