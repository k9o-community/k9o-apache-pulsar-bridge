# Apache Pulsar Event Bridge API reference

For operators. The extension is a manifest only. It exposes one Event Bridge surface and the grants for it. It has no function, route, table, schedule, setting, event or error of its own.

## Contents

1. [Event Bridge surface](#event-bridge-surface)
2. [Grants](#grants)
3. [Other surfaces](#other-surfaces)

## Event Bridge surface

| Field | Value | Notes |
|---|---|---|
| `protocol` | `pulsar` | One protocol per manifest. The runtime picks the connector from it. |
| `direction` | `both` | Ingest and sink. |
| `serialization` | `json` | |

The surface has no other field and no `entry_point`.

## Grants

| Domain | Action | Qualifier | Meaning |
|---|---|---|---|
| `databridge` | `write_stream` | `*` | Ingest: the bridge writes records from the external system into a stream. |
| `databridge` | `read_stream` | `*` | Sink: the bridge reads a stream and delivers its events to the external system. |

The qualifier `*` means the operator binds the stream per install. The grants are exactly those the direction needs: `both` declares `write_stream` and `read_stream`.

## Other surfaces

`console`, `runtime_api` and `background_logic` are `null`. The manifest declares no `requires`, no hooks and no webhook ingress.
