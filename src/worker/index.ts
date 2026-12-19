import { createNeonServerCallerAuthenticationPort } from '@ankhorage/auth-neon';
import { createNeonPostgresAdapter, createNeonPostgresRequestBudget } from '@ankhorage/db-postgres';
import { createTrustedZefixWorkerEntry } from '@ankhorage/projects/worker';

// Server-only: bundled to dist/worker/index.js, never into the public dist/web assets.
// DATABASE_URL and ANKH_AUTH_ALLOWED_SUBJECTS are Worker secret bindings;
// ZEFIX_CREDENTIALS is a Worker secret binding for the declared Zefix operations.
// NEON_AUTH_BASE_URL and NEON_AUTH_JWKS_URL are bound from the provisioned Neon Auth outputs.
export default createTrustedZefixWorkerEntry({
  appId: 'acquisition',
  projectId: 'acquisition',
  environment: 'production',
  operations: {
    'company.search': 'company.search',
    'company.get-by-uid': 'company.get-by-uid',
    'legal-form.list': 'legal-form.list',
    'company.discover': 'lindas-zefix.company.discover',
  },
  database: {
    apis: [
      {
        "id": "acquisition",
        "name": "Acquisition",
        "origin": "internal",
        "protocol": "rest",
        "basePath": "/api/acquisition",
        "endpoints": {
          "companies": {
            "id": "companies",
            "kind": "database",
            "path": "/companies",
            "operations": {
              "company.list": {
                "id": "company.list",
                "intent": "read",
                "protocol": "database",
                "database": {
                  "dataSourceId": "acquisition-db",
                  "collection": "acquisition_companies",
                  "operations": [
                    "select"
                  ]
                },
                "method": "GET",
                "path": "/",
                "pagination": {
                  "kind": "limit-offset",
                  "limitParameter": "limit",
                  "offsetParameter": "offset"
                },
                "request": {
                  "parameters": [
                    {
                      "location": "query",
                      "name": "sort",
                      "required": false,
                      "schema": {
                        "type": "string"
                      }
                    },
                    {
                      "location": "query",
                      "name": "filter[uid]",
                      "required": false,
                      "schema": {
                        "type": "string"
                      }
                    },
                    {
                      "location": "query",
                      "name": "filter[name]",
                      "required": false,
                      "schema": {
                        "type": "string"
                      }
                    },
                    {
                      "location": "query",
                      "name": "filter[legal_seat]",
                      "required": false,
                      "schema": {
                        "type": "string"
                      }
                    },
                    {
                      "location": "query",
                      "name": "filter[legal_form]",
                      "required": false,
                      "schema": {
                        "type": "string"
                      }
                    },
                    {
                      "location": "query",
                      "name": "filter[status]",
                      "required": false,
                      "schema": {
                        "type": "string"
                      }
                    },
                    {
                      "location": "query",
                      "name": "filter[website]",
                      "required": false,
                      "schema": {
                        "type": "string"
                      }
                    },
                    {
                      "location": "query",
                      "name": "filter[follow_up_date]",
                      "required": false,
                      "schema": {
                        "type": "string"
                      }
                    },
                    {
                      "location": "query",
                      "name": "filter[call_outcome]",
                      "required": false,
                      "schema": {
                        "type": "string"
                      }
                    },
                    {
                      "location": "query",
                      "name": "filter[notes]",
                      "required": false,
                      "schema": {
                        "type": "string"
                      }
                    },
                    {
                      "location": "query",
                      "name": "limit",
                      "required": false,
                      "schema": {
                        "type": "string"
                      }
                    },
                    {
                      "location": "query",
                      "name": "offset",
                      "required": false,
                      "schema": {
                        "type": "string"
                      }
                    }
                  ]
                }
              },
              "company.get": {
                "id": "company.get",
                "intent": "read",
                "protocol": "database",
                "database": {
                  "dataSourceId": "acquisition-db",
                  "collection": "acquisition_companies",
                  "operations": [
                    "findById"
                  ]
                },
                "method": "GET",
                "path": "/:id",
                "request": {
                  "parameters": [
                    {
                      "location": "path",
                      "name": "id",
                      "required": true,
                      "schema": {
                        "type": "string"
                      }
                    }
                  ]
                }
              },
              "company.create": {
                "id": "company.create",
                "intent": "create",
                "protocol": "database",
                "database": {
                  "dataSourceId": "acquisition-db",
                  "collection": "acquisition_companies",
                  "operations": [
                    "insert"
                  ]
                },
                "method": "POST",
                "path": "/"
              },
              "company.update": {
                "id": "company.update",
                "intent": "update",
                "protocol": "database",
                "database": {
                  "dataSourceId": "acquisition-db",
                  "collection": "acquisition_companies",
                  "operations": [
                    "update"
                  ]
                },
                "method": "PATCH",
                "path": "/:id",
                "request": {
                  "parameters": [
                    {
                      "location": "path",
                      "name": "id",
                      "required": true,
                      "schema": {
                        "type": "string"
                      }
                    }
                  ]
                }
              },
              "company.delete": {
                "id": "company.delete",
                "intent": "delete",
                "protocol": "database",
                "database": {
                  "dataSourceId": "acquisition-db",
                  "collection": "acquisition_companies",
                  "operations": [
                    "delete"
                  ]
                },
                "method": "DELETE",
                "path": "/:id",
                "request": {
                  "parameters": [
                    {
                      "location": "path",
                      "name": "id",
                      "required": true,
                      "schema": {
                        "type": "string"
                      }
                    }
                  ]
                }
              }
            }
          },
          "contacts": {
            "id": "contacts",
            "kind": "database",
            "path": "/contacts",
            "operations": {
              "contact.list": {
                "id": "contact.list",
                "intent": "read",
                "protocol": "database",
                "database": {
                  "dataSourceId": "acquisition-db",
                  "collection": "acquisition_contacts",
                  "operations": [
                    "select"
                  ]
                },
                "method": "GET",
                "path": "/",
                "request": {
                  "parameters": [
                    {
                      "location": "query",
                      "name": "sort",
                      "required": false,
                      "schema": {
                        "type": "string"
                      }
                    },
                    {
                      "location": "query",
                      "name": "filter[company_uid]",
                      "required": false,
                      "schema": {
                        "type": "string"
                      }
                    },
                    {
                      "location": "query",
                      "name": "filter[name]",
                      "required": false,
                      "schema": {
                        "type": "string"
                      }
                    },
                    {
                      "location": "query",
                      "name": "filter[role]",
                      "required": false,
                      "schema": {
                        "type": "string"
                      }
                    },
                    {
                      "location": "query",
                      "name": "filter[email]",
                      "required": false,
                      "schema": {
                        "type": "string"
                      }
                    },
                    {
                      "location": "query",
                      "name": "filter[phone]",
                      "required": false,
                      "schema": {
                        "type": "string"
                      }
                    }
                  ]
                }
              },
              "contact.create": {
                "id": "contact.create",
                "intent": "create",
                "protocol": "database",
                "database": {
                  "dataSourceId": "acquisition-db",
                  "collection": "acquisition_contacts",
                  "operations": [
                    "insert"
                  ]
                },
                "method": "POST",
                "path": "/"
              }
            }
          },
          "activities": {
            "id": "activities",
            "kind": "database",
            "path": "/activities",
            "operations": {
              "activity.list": {
                "id": "activity.list",
                "intent": "read",
                "protocol": "database",
                "database": {
                  "dataSourceId": "acquisition-db",
                  "collection": "acquisition_activities",
                  "operations": [
                    "select"
                  ]
                },
                "method": "GET",
                "path": "/",
                "request": {
                  "parameters": [
                    {
                      "location": "query",
                      "name": "sort",
                      "required": false,
                      "schema": {
                        "type": "string"
                      }
                    },
                    {
                      "location": "query",
                      "name": "filter[company_uid]",
                      "required": false,
                      "schema": {
                        "type": "string"
                      }
                    },
                    {
                      "location": "query",
                      "name": "filter[kind]",
                      "required": false,
                      "schema": {
                        "type": "string"
                      }
                    },
                    {
                      "location": "query",
                      "name": "filter[occurred_on]",
                      "required": false,
                      "schema": {
                        "type": "string"
                      }
                    },
                    {
                      "location": "query",
                      "name": "filter[summary]",
                      "required": false,
                      "schema": {
                        "type": "string"
                      }
                    }
                  ]
                }
              },
              "activity.create": {
                "id": "activity.create",
                "intent": "create",
                "protocol": "database",
                "database": {
                  "dataSourceId": "acquisition-db",
                  "collection": "acquisition_activities",
                  "operations": [
                    "insert"
                  ]
                },
                "method": "POST",
                "path": "/"
              }
            }
          }
        }
      }
    ],
    dataSources: {
      "acquisition-db": {
        "id": "acquisition-db",
        "kind": "database",
        "name": "Acquisition PostgreSQL",
        "adapter": {
          "id": "acquisition-postgres",
          "kind": "database",
          "packageName": "@ankhorage/db-postgres",
          "exportName": "createNeonPostgresAdapter"
        },
        "endpoints": {},
        "collections": {
          "acquisition_companies": {
            "name": "acquisition_companies",
            "primaryKey": "uid",
            "fields": [
              {
                "name": "uid",
                "type": "text",
                "required": true
              },
              {
                "name": "name",
                "type": "text",
                "required": true
              },
              {
                "name": "legal_seat",
                "type": "text"
              },
              {
                "name": "legal_form",
                "type": "text"
              },
              {
                "name": "status",
                "type": "text",
                "required": true,
                "defaultValue": "new"
              },
              {
                "name": "website",
                "type": "text"
              },
              {
                "name": "follow_up_date",
                "type": "text"
              },
              {
                "name": "call_outcome",
                "type": "text"
              },
              {
                "name": "notes",
                "type": "text"
              }
            ]
          },
          "acquisition_contacts": {
            "name": "acquisition_contacts",
            "fields": [
              {
                "name": "company_uid",
                "type": "text",
                "required": true
              },
              {
                "name": "name",
                "type": "text",
                "required": true
              },
              {
                "name": "role",
                "type": "text"
              },
              {
                "name": "email",
                "type": "text"
              },
              {
                "name": "phone",
                "type": "text"
              }
            ]
          },
          "acquisition_activities": {
            "name": "acquisition_activities",
            "fields": [
              {
                "name": "company_uid",
                "type": "text",
                "required": true
              },
              {
                "name": "kind",
                "type": "text",
                "required": true
              },
              {
                "name": "occurred_on",
                "type": "text",
                "required": true
              },
              {
                "name": "summary",
                "type": "text",
                "required": true
              }
            ]
          }
        }
      }
    },
    createAdapter: (env) => createNeonPostgresAdapter({ connectionString: env.DATABASE_URL ?? '' }),
  },
  createCallerAuthentication: (env) =>
    createNeonServerCallerAuthenticationPort({
      authUrl: env.NEON_AUTH_BASE_URL ?? '',
      ...(env.NEON_AUTH_JWKS_URL === undefined ? {} : { jwksUrl: env.NEON_AUTH_JWKS_URL }),
    }),
  createRequestBudget: (env) =>
    createNeonPostgresRequestBudget({
      connectionString: env.DATABASE_URL ?? '',
      limit: 10,
    }),
});
