# Apache Pulsar Event Bridge usage guide

For integrators and operators. Each task starts from a project and ends in a result you can check. The extension has no function, route or setting, so every task is an operator action on the project: install, credentials, binding. The [README](README.md) has the requirements and the grants.

## Contents

1. [Install the bridge and bind a stream](#1-install-the-bridge-and-bind-a-stream)
2. [Follow the data from end to end](#2-follow-the-data-from-end-to-end)
3. [Change the direction](#3-change-the-direction)
4. [Rotate the credentials](#4-rotate-the-credentials)
5. [Stop the bridge and remove its data](#5-stop-the-bridge-and-remove-its-data)

## 1. Install the bridge and bind a stream

**Goal:** Connect a Pulse Stream stream to Apache Pulsar.

**Before you start**

- A project (`<project-slug>`) and an operator who can install an extension and create a stream binding.
- The stream `<stream-slug>` that the bridge will use.
- An account on Apache Pulsar that can read from and write to a customer topic.

**Steps**

1. Install Apache Pulsar Event Bridge (`apache-pulsar-bridge`) from the catalogue. Expected result: the extension is installed, and it asks for no settings.
2. Enter the credentials for Apache Pulsar in the platform's credential custody. Expected result: the credentials are held by the platform. The extension never receives them.
3. Create a stream binding that names this extension, its manifest version and `<stream-slug>`, confined to that stream. Expected result: the bridge runtime starts the `pulsar` connector for the binding.

**Check**

- A record placed in a customer topic appears in `<stream-slug>`, and an event written to `<stream-slug>` appears in a customer topic.

**When it goes wrong**

- Nothing arrives: the binding does not name this extension and its manifest version, or it is confined to another stream.
- Authentication fails: the credentials in credential custody are missing or belong to another account.

**Next:** [Follow the data from end to end](#2-follow-the-data-from-end-to-end).

## 2. Follow the data from end to end

**Goal:** Know what arrives, where it is stored and what leaves.

- **Arrives from Apache Pulsar:** records from a customer topic. The bridge runtime writes them into the bound stream under the `write_stream` grant. Subject and row-level security (RLS) come from the operator binding.
- **Leaves to Apache Pulsar:** events of the bound stream, read under the `read_stream` grant and delivered to a customer topic as JSON.
- **Stored by the extension:** nothing. It creates no table and holds no credential.

**Check:** the Check step of task 1 shows each direction the bridge declares.

**Next:** [Change the direction](#3-change-the-direction).

## 3. Change the direction

**Goal:** Move records in a direction the manifest does not declare.

The direction is part of the manifest: `both`. The grants match it exactly. Changing the direction or adding a grant needs a new manifest version and fresh operator consent, and a binding names one manifest version.

**Steps**

1. Install the extension version that declares the direction you need.
2. Create a binding for that version.

**Check:** the grants in the [API reference](api-reference.md#grants) match the direction.

**Next:** [Rotate the credentials](#4-rotate-the-credentials).

## 4. Rotate the credentials

**Goal:** Replace the credentials for Apache Pulsar without changing the bridge.

**Steps**

1. Enter the new credentials in the platform's credential custody.
2. Remove the old credentials from credential custody.

The extension holds no credential, so the extension and the binding stay as they are.

**Check:** a new event reaches a customer topic.

**When it goes wrong:** authentication fails when the new credentials belong to another account or lack the access described in [Requirements](README.md#3-requirements).

**Next:** [Stop the bridge and remove its data](#5-stop-the-bridge-and-remove-its-data).

## 5. Stop the bridge and remove its data

**Goal:** Stop the flow and leave nothing behind.

**Steps**

1. Remove the stream binding. The flow stops.
2. Remove the credentials from credential custody.
3. Uninstall the extension from the project.

The extension stores nothing, so it has no data of its own to remove. Records already written to the stream stay where they are.
