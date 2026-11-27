/**
 * Effect's own workflow engine on Pie's database, so plugins can write
 * multi-step processes with effect/workflow (Activity, DurableDeferred,
 * DurableClock) and keep everything in one file.
 *
 * Pie writes no engine of its own: this is effect/cluster's
 * ClusterWorkflowEngine on a SingleRunner (one process, shards held in
 * memory) whose message storage is the same SqlClient as the session logs.
 * Cluster creates its tables (`cluster_messages`, `cluster_replies`, ...).
 *
 * Like any workflow engine, it re-runs the workflow body on replay; only the
 * steps are memoized. Activities that were running when the process died run
 * again: keep them idempotent.
 */
import { Layer } from "effect"
import { ClusterWorkflowEngine, SingleRunner } from "effect/cluster"
import { Digest } from "effect/crypto"
import type { SqlClient } from "effect/sql"
import type { WorkflowEngine } from "effect/workflow"

export const layer: Layer.Layer<WorkflowEngine.WorkflowEngine, never, SqlClient.SqlClient> = ClusterWorkflowEngine.layer.pipe(
  Layer.provide(SingleRunner.layer({ runnerStorage: "memory" })),
  Layer.provide(Digest.layerWebCrypto),
  Layer.orDie
)
