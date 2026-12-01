# Apache Pulsar Event Bridge

Apache Pulsar Event Bridge (slug `apache-pulsar-bridge`) is an extension that declares the `pulsar` Event Bridge surface and the `databridge` stream grants that connect a Pulse Stream stream to Apache Pulsar. Records in a customer topic are brought into the bound Pulse Stream stream, and events of the bound stream are delivered to a customer topic. The platform's bridge runtime hosts the transport; the extension carries no code of its own. Subject and row-level security (RLS) come from the operator binding.

## Contents

1. [Quick start](#1-quick-start)
2. [What it does and does not do](#2-what-it-does-and-does-not-do)
3. [Requirements](#3-requirements)
4. [Install and configure](#4-install-and-configure)
5. [Troubleshooting](#5-troubleshooting)
6. [What it stores and where it sends data](#6-what-it-stores-and-where-it-sends-data)
7. [Limits](#7-limits)
8. [Placeholders](#8-placeholders)
9. [Where to go next](#9-where-to-go-next)

## 1. Quick start

1. Install the extension in `<project-slug>` from the catalogue ([Install and configure](#4-install-and-configure)).
2. Have an operator enter the credentials for Apache Pulsar in the platform's credential custody ([Requirements](#3-requirements)).
3. Have an operator create a stream binding that names this extension, its manifest version and the stream `<stream-slug>`. The binding sets the stream the bridge may use.

Once the bridge is bound, an event published to `<stream-slug>` is delivered to the target the binding names, and events the bridge receives from it are written to the same stream. Publishing needs project admin; reading needs project admin or auditor. The SDK is `@k9o/core`, with `K9O_API_KEY` in the environment:

`snippets/illustrative/publish-and-read-events.ts`

Illustrative: shows the shape of the call. Replace the placeholders for your project.

```ts
import { createClient, KError } from "@k9o/core";

const k9o = createClient({
  orgSlug: "<org-slug>",
  projectSlug: "<project-slug>",
  apiKey: process.env.K9O_API_KEY,
});

try {
  await k9o.streams.publish("<stream-slug>", { id: "order-1", total: 42 });

  const { data } = await k9o.streams.replay("<stream-slug>", { limit: 10 });
  for (const event of data.events) {
    console.log(event.sequence, event.subject, JSON.stringify(event.data));
  }
  console.log(data.hasMore, data.nextCursor);
} catch (e) {
  if (e instanceof KError) console.error(e.code, e.message);
  else throw e;
}
```

`publish` returns `{ data, meta }` with `streamSlug`, `subject`, `bytes` and `accepted` in `data`. `replay` returns `{ data, meta }`; `data.events` is an array of `{ sequence, subject, data, publishedAt }`, and `data.nextCursor` and `data.hasMore` page through the rest. A failure throws `KError`, and the catch block prints its `code` and `message`.

The [usage guide](usage-guide.md) walks through the tasks. The `<org-slug>`, `<project-slug>` and `<stream-slug>` placeholders are listed in [section 8](#8-placeholders).

## 2. What it does and does not do

**It does**

- Declare one `event_bridge` surface: protocol `pulsar`, direction `both` (both ingest and sink: records come in from the external system and Pulse Stream events go out to it), serialization JSON.
- Declare the least-privilege `databridge` grants for that direction and nothing else.
- Act as the signed, installed principal that an operator's stream binding names, by extension id and manifest version.

**It does not**

- Contain or run any code. The `console`, `runtime_api` and `background_logic` surfaces are `null`, and there is no `entry_point`.
- Hold or declare any credential, secret or token. Credentials stay in the platform's credential custody.
- Provide a route, a Console page, a schedule, a webhook, a hook or a setting.

## 3. Requirements

| Need | Detail |
|---|---|
| Platform | A project with the Event Bridge runtime. |
| Operator binding | A stream binding that names this extension and its manifest version and is confined to the stream the bridge may use. |
| Credentials | The credentials for Apache Pulsar, entered by an operator in the platform's credential custody. The extension never receives them. |
| External account | An account on Apache Pulsar that can read from and write to a customer topic. |

## 4. Install and configure

Install the extension in the project from the catalogue. It has no settings: every behaviour comes from the operator binding and the bridge runtime.

| Setting | Type | Default | Range | Effect |
|---|---|---|---|---|
| None | | | | The manifest declares no settings. |

The grants below are fixed by the manifest. The qualifier `*` means the stream is not fixed in the manifest: the operator binds the stream per install.

| Domain | Action | Qualifier | Meaning |
|---|---|---|---|
| `databridge` | `write_stream` | `*` | Ingest: the bridge writes records from the external system into a stream. |
| `databridge` | `read_stream` | `*` | Sink: the bridge reads a stream and delivers its events to the external system. |

## 5. Troubleshooting

| You see | Cause | Fix |
|---|---|---|
| No events reach Apache Pulsar | No stream binding names this extension and its manifest version, or the binding is confined to a different stream. | Create or correct the binding for `<stream-slug>`. |
| Authentication to Apache Pulsar fails | The credentials in credential custody are missing, expired or for another account. | Enter the credentials again in credential custody. |

## 6. What it stores and where it sends data

The extension stores nothing and creates no table. It holds no credential.

What leaves the platform is decided by the bridge runtime and the operator binding, not by this extension: events of the bound stream go to a customer topic on Apache Pulsar, as JSON. Records read from a customer topic are written into the bound stream. The extension names no host: the endpoint comes from the binding.

## 7. Limits

The manifest sets one limit: the description is at most 280 characters. The extension sets no rate limit, payload cap, page size or timeout. Limits that apply to a delivery come from the bridge runtime and from Apache Pulsar.

## 8. Placeholders

| Placeholder | Stands for | Where to find it |
|---|---|---|
| `<project-slug>` | The slug of the project that installs the extension. | The project settings. |
| `<stream-slug>` | The Pulse Stream stream the operator binds to the bridge. | The stream list of the project. |
| `<org-slug>` | Your organization slug. | The Console, in the organization settings. |

## 9. Where to go next

- [Usage guide](usage-guide.md): install the bridge, follow the data, change the direction, stop it.
- [API reference](api-reference.md): the surface and the grants.
