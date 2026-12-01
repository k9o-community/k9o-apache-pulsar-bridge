/**
 * k9o-apache-pulsar-bridge: first-party Event Bridge extension identity for Apache Pulsar.
 *
 * This extension carries no transport code. The transport is hosted by the platform's `bridge-runtime`; this
 * manifest is the authored, signed, installed principal that a stream binding keys on (`extensionId` +
 * `manifestVersion`), authorised by the `databridge` stream grant(s) and an operator `confined-to` binding. There is
 * one `protocol` per manifest. There is no `entry_point`: for a runtime-hosted protocol it is absent and the runtime
 * selects the connector by `protocol` = the binding `target_kind`.
 */

import type { Manifest } from "@k9o/extension-manifest";
import { MANIFEST_VERSION_V2_LAUNCH } from "@k9o/extension-manifest";

type EventBridgeSurface = {
  readonly direction: "ingest" | "sink" | "both";
  readonly protocol: "pulsar";
  readonly serialization: "json";
};

type PulsarBridgeManifest = Omit<Manifest, "surfaces" | "permissions" | "attribution"> & {
  readonly permissions: ReadonlyArray<{ readonly domain: "databridge"; readonly action: "write_stream" | "read_stream"; readonly qualifier: string }>;
  readonly surfaces: {
    readonly console: null;
    readonly runtime_api: null;
    readonly background_logic: null;
    readonly event_bridge: EventBridgeSurface;
  };
  readonly attribution: { readonly built_by: string; readonly class: "Anchor"; readonly function_category: "event-bridge" };
};

export const manifest: PulsarBridgeManifest = {
  manifest_version: MANIFEST_VERSION_V2_LAUNCH,
  slug: "apache-pulsar-bridge",
  name: "Apache Pulsar Event Bridge",
  version: "1.0.1",
  publisher: {
    name: "Kilimanjaro",
    url: "https://kilimanjaro.dev",
  },
  description:
    "Event Bridge between Pulse Stream and Apache Pulsar: consume messages from a customer topic into Pulse Stream, and publish Pulse Stream events to a topic. Credentials stay in Kibo; subject and RLS come from the operator binding.",
  permissions: [
    // Ingest (external -> Pulse Stream). Qualifier "*": the target stream slug is bound per install by the operator.
    { domain: "databridge", action: "write_stream", qualifier: "*" },
    // Sink (Pulse Stream durable consumer -> external). Qualifier "*": the source stream slug is bound per install by the operator.
    { domain: "databridge", action: "read_stream", qualifier: "*" },
  ],
  // Direction "both": this system is both a producer and a consumer, like the other bidirectional bridges.
  surfaces: {
    // No extension code: the transport is hosted by bridge-runtime, so the three code surfaces are null.
    console: null,
    runtime_api: null,
    background_logic: null,
    event_bridge: {
      direction: "both",
      protocol: "pulsar",
      serialization: "json",
    },
  },
  attribution: {
    built_by: "kilimanjaro",
    class: "Anchor",
    function_category: "event-bridge",
  },
} as PulsarBridgeManifest;
