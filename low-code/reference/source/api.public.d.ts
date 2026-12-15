/**
 * Generated public low-code method contract used by the documentation reference.
 */
declare class vault {
  /** Gets the parent and selected revision with revision.value as the stored text string.
     * With no selector, reads the latest enabled revision whose validFrom is at most now.
     * A version/validFrom selector reads that exact retained revision, including disabled history.
     * Instance access follows the execution account and the Secret access policy. Existing Secrets retain their previous rules until their policy is changed.
     * Saved personal Component/Tool reads require the exact grant and map its requested name.
     * Example:
     * const secret = await vault.get('TOKEN', { scope: 'user' });
     * const token = secret.revision.value;
     */
  static get(name: string, options?: SecretGetOptions): Promise<SecretWithValue>;

  /** Creates a new parent and first revision atomically. An existing name conflicts. No value in the result.
     * New instance Secrets default to restricted. Pass users and groups as instance-local IDs. The users list accepts service-account user IDs.
     * Example:
     * const secret = await vault.create('TOKEN', { value: input.token }, { scope: 'user' });
     */
  static create(name: string, data: SecretCreateInput, options?: SecretScopeOptions): Promise<Secret | null>;

  /** Updates parent properties at its metadata counter. Never changes revision values.
     * For an instance Secret, set restricted, users, or groups to change its access policy. Other metadata updates preserve existing access.
     * Example:
     * const current = await vault.get('TOKEN');
     * await vault.update('TOKEN', { version: current.version, description: 'CRM credential' });
     */
  static update(name: string, data: SecretUpdateInput, options?: SecretScopeOptions): Promise<Secret | null>;

  /** Deletes the whole parent and its values; a non-null version/validFrom deletes only that exact revision.
     * Historical values remain accessible until their revision or parent is deleted.
     * Example:
     * await vault.delete('TOKEN', { scope: 'user', validFrom: input.version });
     */
  static delete(name: string, options?: SecretDeleteOptions): Promise<void | null>;

  /** Adds a new immutable revision to an existing parent. Returns its metadata, never value.
     * Default/null validFrom activates now and retires previous eligible/scheduled revisions.
     * A future validFrom schedules activation while the current value remains available until then.
     * Duplicate validFrom conflicts. Cache invalidation follows commit; no relogin is required.
     * Instance total/active revision quotas remain enforced.
     * Example:
     * const rotated = await vault.rotate('TOKEN', { value: input.token }, { scope: 'user', validFrom: null });
     */
  static rotate(name: string, data: SecretRotateInput, options?: SecretRotateOptions): Promise<SecretWithRevision | null>;

  /** Lists metadata for retained revisions. limit 1–100, default 50; follow nextCursor until null, including empty pages. */
  static listRevisions(name: string, options?: SecretRevisionListOptions): Promise<SecretRevisionPage>;

  /** Returns a usable integration access token and its matching expiry; refreshes when required.
     * Saved component/Tool reads retain their exact grants. Direct SDK reads require owner/admin access.
     * Never returns refresh tokens or client secrets. Do not log the result.
     * Example:
     * const token = await vault.getAccessToken('CRM', { scope: 'user' });
     * await api.httpCall({ url: input.url, headers: { Authorization: `Bearer ${token.accessToken}` } });
     */
  static getAccessToken(name: string, options?: SecretScopeOptions): Promise<VaultAccessToken>;

  /** Owner/admin configuration metadata, including the definition revision guard; no credentials. */
  static getIntegrationMetadata(name: string, options?: SecretScopeOptions): Promise<VaultIntegrationMetadata>;

  /** Discovers provider metadata. Does not create a connection or grant consent. */
  static discoverIntegration(name: string, data: VaultIntegrationConfig, options?: SecretScopeOptions): Promise<VaultIntegrationDiscovery>;

  /** Saves the guarded definition and starts interactive OAuth. Returns an authorization URL;
     * the verified initiating user completes consent through the existing frontend callback.
     * Instance scope requires a verified personal instance administrator. Unavailable with `readOnly: true` (throws an error).
     * Example:
     * const pending = await vault.connectIntegration('CRM', {
     *   resourceUrl: input.resourceUrl, scopes: ['read'], expectedRevision: null,
     * }, { scope: 'user' });
     */
  static connectIntegration(name: string, data: VaultConnectIntegrationInput, options?: SecretScopeOptions): Promise<VaultIntegrationConnectResult | null>;

  /** Disables the stored connection and invalidates credentials, retaining definition/history/grants.
     * Does not promise revocation at the external provider. Unavailable with `readOnly: true` (throws an error).
     */
  static disconnectIntegration(name: string, options?: SecretScopeOptions): Promise<{ name: string; disabled: boolean } | null>;
}

declare class instance {
  /**
     * Reads from an access-controlled instance resource, application table/view, or earlier CTE.
     * Each source accepts an optional alias. The default field qualifier is its declared name.
     * For joins, qualify field names. A qualified string such as 'Jobs.status' returns 'Jobs_status'.
     * Use a field projection with as when you want a different result key. Alias repeated sources.
     * Joins and ordered CTEs require source access for the caller and executor.
     * Returns data, results, next, and total when count is true. take defaults to 100 for relational queries.
     *
     * Jobs queried directly retain the history projection and Vault masking. Joining Jobs uses metadata only.
     * Keys and SecretsData require from.options.id. WebhookAttempts requires from.options.webhookId
     * (take up to 200). JobTriggers requires from.options.jobId (take up to 100) and exposes redacted.
     * These four resources and Logs are standalone reads. Logs supports request.end, numeric HTTP status,
     * actor, request and operation filters, explicit args previews and a read-only scan estimate in from.options.explain.
     *
     * @example
     * const page = await instance.select({
     *   from: { database: 'integration_sftp' },
     *   joins: [{
     *     from: { resource: 'Jobs' }, type: 'left',
     *     on: { left: 'integration_sftp.jobId', right: 'Jobs.jobId' },
     *   }],
     *   fields: ['integration_sftp.fileName', 'Jobs.status'],
     *   filter: { field: 'integration_sftp.timestamp', op: 'gte', value: '2026-11-30T17:00:00Z' },
     *   sort: ['-integration_sftp.timestamp', 'integration_sftp.storageEntryId'],
     *   take: 100,
     *   count: true,
     * });
     */
  static select(query: APIInstanceJobsQuery & { from: APIInstanceResourceSource<'Jobs'> }): Promise<APIInstanceJobsResult>;

  static select(query: APIInstanceBoundQuery<'JobTriggers', { jobId: string }>): Promise<APIInstanceJobTriggersResult>;

  static select(query: APIInstanceBoundQuery<'WebhookAttempts', { webhookId: string }>): Promise<APIInstanceQueryResult>;

  static select(query: APIInstanceBoundQuery<APIInstanceMetadataResource, { id: string }>): Promise<APIInstanceQueryResult>;

  /**
     * Reads the current instance's operational logs with INSTANCE_ADMIN access for caller and executor.
     * Select narrow fields and a bounded time range. Filter by service, event, numeric HTTP status,
     * identified userId, request path, execution or operation ID, and other listed fields.
     * A nonempty userId identifies an actor but does not prove a separate request.authorized event.
     * Use eq/in, ranges, and/or/not, null checks and text matching such as ilike for text fields.
     * Use a scalar path on args to filter structured values, for example path:['details','http','response','status'],
     * unpackJsonAt:[0], filterType:'number'. Only explicitly selecting args returns a bounded redacted
     * preview and limits take to 100. Payloads and credential fields are unnecessary for normal request tables.
     * Use from.options.explain:true to return scan only, without retrieving rows. The default and hard
     * maximumBytesBilled is 5 GiB per call; set a lower integer cap where useful. A small page does not cap
     * bytes scanned. Use narrower time windows on a budget error, and count:true for a separate count-only read.
     *
     * @example
     * const page = await instance.select({
     *   from: { resource: 'Logs' },
     *   fields: ['logId', 'time', 'status', 'requestMethod', 'requestPath', 'duration', 'error'],
     *   filter: { and: [
     *     { field: 'service', op: 'eq', value: 'RUN' },
     *     { field: 'event', op: 'eq', value: 'request.end' },
     *     { field: 'status', op: 'gte', value: 400 },
     *     { field: 'status', op: 'ne', value: 404 },
     *     { field: 'userId', op: 'isNotNull' },
     *     { field: 'userId', op: 'ne', value: '' },
     *     { field: 'time', op: 'gte', value: new Date(Date.now() - 3_600_000).toISOString() },
     *     { field: 'time', op: 'lt', value: new Date().toISOString() },
     *   ] },
     *   take: 100,
     * });
     */
  static select(query: APIInstanceLogsQuery & { from: { options: { explain: true } } }): Promise<APIInstanceLogsResult & { scan: APIInstanceLogScanEstimate }>;

  static select(query: APIInstanceLogsQuery): Promise<APIInstanceLogsResult>;

  static select(query: APIInstanceRelationalQuery): Promise<APIInstanceQueryResult>;

  /**
     * Executes one parameterized SQL SELECT/WITH in a read-only transaction.
     * Requires INSTANCE_ADMIN on the effective executor. Use select for queries governed by source ACLs.
     *
     * @example
     * const rows = await instance.query('SELECT CAST($1 AS integer) AS value', [42]);
     */
  static query(sql: string, params?: any[]): Promise<any>;
}

declare class serviceAccount {
  /** Reads a service account admitted by IAM and its management ACL.
     * Example: const account = await serviceAccount.get({ name: 'erp-sync' });
     */
  static get(ref: ServiceAccountRef): Promise<ServiceAccountRecord>;

  /** Lists visible service accounts; authorization is applied before pagination.
     * Example: const accounts = await serviceAccount.list({ take: 20, count: true });
     */
  static list(query?: ServiceAccountQuery): Promise<CollectionResult<ServiceAccountRecord>>;

  /** Atomic account + ACL + memberships creation; default ACL contains creator and self.
     * Example:
     * const account = await serviceAccount.create({ name: 'erp-sync', memberships: { roleGroups: ['Integration runtime'] } });
     */
  static create(input: ServiceAccountCreateInput): Promise<ServiceAccountRecord>;

  /** Omitted fields preserve values; [] clears memberships/ACL entries. Requires version.
     * Example:
     * const account = await serviceAccount.get('erp-sync');
     * await serviceAccount.update('erp-sync', { version: account.version, memberships: { roleGroups: [] } });
     */
  static update(ref: ServiceAccountRef, input: ServiceAccountUpdateInput): Promise<ServiceAccountRecord>;

  /** Deletes the account and its credentials through the existing account lifecycle.
     * Example: await serviceAccount.delete('erp-sync');
     */
  static delete(ref: ServiceAccountRef): Promise<ServiceAccountRecord>;

  /** Activates the account within the caller's current delegation ceiling.
     * Example: await serviceAccount.activate('erp-sync');
     */
  static activate(ref: ServiceAccountRef): Promise<ServiceAccountRecord>;

  /** Disables the account while preserving its API key records.
     * Example: await serviceAccount.disable('erp-sync');
     */
  static disable(ref: ServiceAccountRef): Promise<ServiceAccountRecord>;

  /** Restores a deleted account as inactive; deleted credentials are not restored.
     * Example: await serviceAccount.restore('erp-sync');
     */
  static restore(ref: ServiceAccountRef): Promise<ServiceAccountRecord>;

  /** Enables platform access within the current delegation ceiling.
     * Example: await serviceAccount.enablePlatformAccess('erp-sync');
     */
  static enablePlatformAccess(ref: ServiceAccountRef): Promise<ServiceAccountRecord>;

  /** Disables platform access using the same IAM, ACL and target-rank policy.
     * Example: await serviceAccount.disablePlatformAccess('erp-sync');
     */
  static disablePlatformAccess(ref: ServiceAccountRef): Promise<ServiceAccountRecord>;

  /** Lists safe key metadata without usable credentials.
     * Example: const keys = await serviceAccount.getKeys('erp-sync', { take: 20 });
     */
  static getKeys(ref: ServiceAccountRef, query?: ServiceAccountQuery): Promise<CollectionResult<ServiceAccountKey>>;

  /** Reads a key by its UUID; the credential value is never returned.
     * Example: const key = await serviceAccount.getKey('erp-sync', input.userKeyId);
     */
  static getKey(ref: ServiceAccountRef, userKeyId: string): Promise<ServiceAccountKey>;

  /** Return secret once; store it immediately and never log it.
     * Example:
     * const key = await serviceAccount.createKey('erp-sync', { name: 'primary', restricted: false });
     * await vault.create('ERP_API_KEY', { value: key.secret });
     */
  static createKey(ref: ServiceAccountRef, input: ServiceAccountKeyCreateInput): Promise<ServiceAccountKeyCreated>;

  /** expireAt is immutable here; use rotateKey to change the successor expiry.
     * Example:
     * const key = await serviceAccount.getKey('erp-sync', input.userKeyId);
     * await serviceAccount.updateKey('erp-sync', key.userKeyId, { version: key.version, name: 'primary' });
     */
  static updateKey(ref: ServiceAccountRef, userKeyId: string, input: ServiceAccountKeyUpdateInput): Promise<ServiceAccountKey>;

  /** Creates a new credential; gracePeriodMs defaults to 0, max 365 days.
     * Omit expireAt to inherit it, pass null for no expiration, or a date at least four hours ahead.
     * Example:
     * const key = await serviceAccount.getKey('erp-sync', input.userKeyId);
     * const { newKey } = await serviceAccount.rotateKey('erp-sync', key.userKeyId, { version: key.version, gracePeriodMs: 60000 });
     * await vault.rotate('ERP_API_KEY', { value: newKey.secret });
     */
  static rotateKey(ref: ServiceAccountRef, userKeyId: string, input: ServiceAccountKeyRotateInput): Promise<ServiceAccountKeyRotated>;

  /** Revokes a key without requiring a delegation ceiling; role, ACL and target rank still apply.
     * Example: await serviceAccount.revokeKey('erp-sync', input.userKeyId);
     */
  static revokeKey(ref: ServiceAccountRef, userKeyId: string): Promise<ServiceAccountKey>;
}

declare class api {
  /**
     * Creates a logical database through durable Database Operations and waits for verified DDL commit.
     * Accepted work survives a disconnected caller. Standard index builds can block writes.
     * The server assigns databaseId, version, and timestamps;
     * never generate or send those values. A normal database needs at least one definition.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * await api.createDatabase({
     *   name: 'audit_log',
     *   category: 'Ops',
     *   desc: 'Audit',
     *   restricted: false,
     *   groups: [],
     *   users: [],
     *   definition: [{
     *     name: 'auditId', type: 'UUID',
     *     isPrimaryKey: true, isArray: false, isUnique: true,
     *     isNullable: false, isIndex: true, foreignReferences: [],
     *   }],
     * });
     */
  static createDatabase(data: DatabaseCreateInput): Promise<Database>;

  /**
     * Clones a logical database by name.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     * - By default waits for the clone and returns cloned database metadata.
     * - Set `{ async: true }` to start a backend clone task and return immediately with an accepted response.
     * - Omit `name` to use the backend default source-name plus `_Clone`.
     *
     * Example:
     * const result = await api.cloneDatabase('customers', {
     *   includeItems: false,
     *   includePartitions: true,
     * });
     *
     * return result.databases;
     */
  static cloneDatabase<TAsync extends boolean = false>(
      name: string,
      options?: DatabaseCloneInput & { async?: TAsync },
    ): Promise<
      TAsync extends true
        ? CloneDatabaseAcceptedResponse
        : TAsync extends false
          ? CloneDatabaseCompletedResponse
          : CloneDatabaseResponse
    >;

  /**
     * Exports a logical table, saved view, or materialized view by name directly into Storage as CSV, TSV, NDJSON, or XLSX.
     * The root and every structured join may independently target any of these relation types.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     * - By default waits for the export, final compose, and storage entry persistence.
     * - CSV is the default and its dialect, headers, and byte map are indexed during upload.
     * - XLSX streams directly from the database through the native Storage writer into the final resumable upload,
     *   preserves database value types where Excel supports them, and runs a server-side COUNT(*) before starting.
     *   A failed export is discarded and can be retried by its job; a header row leaves 1,048,575 data rows available.
     * - By default the call completes synchronously in its current runtime. Set `async: true` to queue it on Processor and receive a jobId.
     * - With `compress: true`, `prepareForRead: 'sync'` waits for indexed read preparation, while `'async'` queues preparation after saving the archive.
     * - Omit `storageDestination` for private user storage, use `ROOT` for Explorer root,
     *   or provide an accessible Explorer folder storageEntryId.
     *
     * Example:
     * const result = await api.exportDatabase('contracts', {
     *   format: 'xlsx',
     *   storageDestination: 'ROOT',
     *   fileName: 'contracts-full.xlsx',
     *   restricted: false,
     *   fields: ['contractId', 'customerId'],
     *   sort: { contractId: 'ASC' },
     * });
     *
     * return result.storageEntryId;
     */
  static exportDatabase<TAsync extends boolean = false>(
      name: string,
      options?: ExportDatabaseOptions & { async?: TAsync },
    ): Promise<
      TAsync extends true
        ? ExportDatabaseAcceptedResponse
        : TAsync extends false
          ? ExportDatabaseCompletedResponse
          : ExportDatabaseResponse
    >;

  /**
     * Explicitly starts an UPDATE, DELETE, reviewed view mutation, or TRUNCATE in Operations.
     * Existing mutation methods remain synchronous. This call cannot join transactionDatabase.
     * System messages are suppressed by default; set skipNotification: false to opt in.
     * Retry resumes the remaining durable workset without repeating committed batches.
     * Example:
     * const operation = await api.startDatabaseOperation('orders', {
     *   action: 'UPDATE', request: { filter: { field: 'status', op: 'eq', value: 'READY' } },
     *   data: { status: 'PROCESSED' }, skipNotification: false,
     * });
     */
  static startDatabaseOperation(name: string, options: Omit<DatabaseOperationInput, 'databaseName'>): Promise<{ accepted: true; jobId: string; status: string }>;

  /** Validates a Storage file and creates an import operation; System messages default off. */
  static importDatabase(name: string, options: ImportDatabaseOptions): Promise<{ importId: string; jobId: string; status: string }>;

  /** Revalidates a corrected source-to-target mapping. */
  static updateDatabaseImportMapping(
      importId: string, mapping: NonNullable<ImportDatabaseOptions['mapping']>,
    ): Promise<{ importId: string; status: string }>;

  /** Starts the transactional write after a reviewed preview. */
  static commitDatabaseImport(importId: string): Promise<{ importId: string; status: string }>;

  /**
     * Outside an explicit caller transaction, waits for a durable schema operation and verified DDL commit.
     * Explicit caller transactions retain synchronous DDL within their configured transaction budget.
     * The old definition/version remains authoritative until commit.
     * Updates selected logical-database fields by name. The public contract requires the current
     * version for optimistic locking; send only the fields that should change. Do not
     * copy server-owned databaseId, timestamps, or size into this payload.
     * options.indexes replaces the complete managed index set; unchanged named indexes
     * retain their physical index and metadata version. Omit options to preserve it.
     * definition replaces the complete column set: preserve databaseDefinitionId for
     * existing columns and omit definition for an index-only update.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * await api.updateDatabase('orders', {
     *   version: current.version,
     *   audit: true,
     * });
     */
  static updateDatabase(name: string, data: DatabaseUpdateInput): Promise<Database>;

  /**
     * Soft-deletes a logical database and its active partition subtree by name.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * await api.deleteDatabase('orders');
     */
  static deleteDatabase(name: string): Promise<void>;

  /**
     * Restores a deleted logical database by its original name.
     * The name must identify exactly one accessible deleted database; for ambiguous
     * names select the database by ID through REST or the UI. Strings always mean names.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * await api.restoreDatabase('orders');
     */
  static restoreDatabase(name: string): Promise<void>;

  /**
     * Removes all rows from a logical database selected by name.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     * - TRUNCATE does not create row audit events, even when database audit is enabled.
     * - Use an ordinary filtered delete, such as primary key IS NOT NULL, to preserve row audit events.
     * - Identity counters are preserved by default.
     * - Set restartIdentity only when generated key reuse is explicitly intended.
     *
     * Example:
     * await api.truncateDatabase('orders', { restartIdentity: false });
     */
  static truncateDatabase(
      name: string,
      options?: TruncateDatabaseOptions,
    ): Promise<void>;

  /**
     * Runs database-data operations inside a short-lived transaction.
     *
     * Notes:
     * - Commits automatically when the callback resolves.
     * - Rolls back automatically when the callback throws.
     * - The default timeout is 15,000 ms.
     * - Use `{ flexTimeout: true }` when the transaction intentionally needs
     *   the enclosing execution's remaining timeout budget.
     * - Long transactions reserve a database connection and may retain locks;
     *   keep waits and remote side effects outside the callback when possible.
     * - READ COMMITTED is the default isolation level; choose isolationLevel explicitly
     *   for the workflow. Atomic commit/rollback is supported at every level.
     * - Use READ COMMITTED for known-key batches protected by row locks/constraints;
     *   use SERIALIZABLE for decisions across a read set or absence checks.
     * - Reads can conflict under SERIALIZABLE even when written keys differ.
     * - DATABASE_TRANSACTION_CONFLICT has statusCode 409, retryable:true and
     *   cause.code 40001 (serialization) or 40P01 (deadlock). Roll back and retry
     *   the complete transaction, including reads/decisions, with a bounded budget.
     * - Callback replay requires { retry: true, attempts: 3 } (3 total by default).
     *   Only 40001/40P01 after confirmed rollback qualify; uncertain COMMIT is never replayed.
     *   All attempts share one deadline. External effects and JavaScript state
     *   are not rolled back; retryable does not authorize replaying a whole Job.
     * - Parallel tx.* operations are rejected; await each tx.* call sequentially.
     * - tx.trigger* stages durable automation with the data writes. A failed admission
     *   aborts the transaction. Publication starts after commit and can recover a lost wake.
     *
     * Example:
     * await api.transactionDatabase(async (tx) => {
     *   const existing = await tx.getDatabaseData(
     *     'contracts',
     *     { filter: { field: 'contractId', op: 'eq', value: api.input('contractId') }, take: 1 },
     *     { lock: 'update' },
     *   );
     *   if (existing.results === 0) {
     *     await tx.insertDatabaseData('contracts', [
     *       { contractId: api.input('contractId') },
     *     ]);
     *   }
     * }, { isolationLevel: 'SERIALIZABLE' });
     */
  static transactionDatabase<T>(
      callback: (tx: DatabaseTransactionApi) => Promise<T> | T,
      options?: DatabaseTransactionStartOptions,
    ): Promise<T>;

  /**
     * Reads rows from a database, view, or materialized view using the structured query shape.
     *
     * Notes:
     * - This is the canonical read API.
     * - debug:true previews the complete estimated read/count plans without fetching records.
     *   The result contains only debug.explain and optional debug.countExplain.
     *   Unsupported data sources and writable caller transactions reject diagnostics.
     * - Pass take: null for a bounded 2,000-row page without a warning.
     * - Omitting take also uses 2,000 rows and logs one warning per execution.
     *
     * Example:
     * const rows = await api.getDatabaseData('customers', {
     *   fields: ['customerId', 'name'],
     *   filter: { field: 'status', op: 'eq', value: 'ACTIVE' },
     *   sort: { name: 'ASC' },
     *   take: 100,
     * });
     */
  static getDatabaseData<T = any>(
      name: string,
      request: DatabaseBoundedReadQuery & { debug: true },
    ): Promise<DatabaseExplainResult>;

  static getDatabaseData<T = any>(
      name: string,
      request?: DatabaseBoundedReadQuery & { debug?: false },
    ): Promise<GetDatabaseDataResponse<T>>;

  static getDatabaseData<T = any>(
      name: string,
      request: DatabaseBoundedReadQuery,
    ): Promise<GetDatabaseDataResponse<T> | DatabaseExplainResult>;

  /**
     * Reads one matching row from a database, view, or materialized view in a single operation,
     * returning null when absent.
     * The query supports fields, filter, joins and sort but not take, skip or count.
     * Specify sort when choosing among multiple matching rows matters.
     * Example: const customer = await api.getDatabaseDataRow('customers',
     *   { filter: { field: 'customerId', op: 'eq', value: customerId } });
     */
  static getDatabaseDataRow<T = any>(name: string, query: DatabaseRowQuery): Promise<T | null>;

  /** Counts matching rows in a database, view, or materialized view with one query. */
  static countDatabase(name: string, query?: DatabaseCountQuery): Promise<number>;

  /**
     * Processes a large database, view, or materialized-view result in sequential,
     * awaited batches without collecting
     * all rows in the isolate. Specify query.take or options.fullScan:true.
     * Every non-final batch has exactly batchSize rows when available (default 10,000).
     * The callback may await writes; do not accumulate batches in an array.
     * Auto plans once, without COUNT. Replaced cursors retain one read-only snapshot;
     * callback writes use separate connections. Simple keysets remain live.
     *
     * Example:
     * await api.walkDatabaseData('customers', { take: 100000, sort: ['customerId'] },
     *   async (batch) => {
     *     await api.upsertDatabaseData('customer_export', batch, { return: false });
     *   }, { batchSize: 10000 });
     */
  static walkDatabaseData<T = any>(
      name: string,
      query: Omit<SelectInput, 'debug'>,
      callback: (batch: T[], context: { batch: number; processed: number }) => void | Promise<void>,
      options?: DatabaseWalkOptions,
    ): Promise<DatabaseWalkResult>;

  /**
     * Reads newest-first audit events. Prefer narrow fields and changed/filter over a
     * full snapshot.* or changes.* payload. Missing requested paths return null.
     */
  static getDatabaseAudit(
      name: string,
      query?: DatabaseAuditQuery,
    ): Promise<DatabaseAuditResponse>;

  /**
     * Inserts rows. Pass options to control the response: return defaults to true and
     * onlyKeys returns only primary-key fields. Insert always validates the complete
     * row required for creation; patch is not an insert option.
     *
     * Notes:
     * - Low-code mutations execute atomically in one transaction within the remaining execution memory/time budget. An explicit caller transaction retains its configured timeout.
     * - REST/public SDK requests retain the 100,000-row limit per request.
     * - return defaults to true and includes full rows. return: false omits data; onlyKeys
     *   returns primary keys only. Returning full rows has a higher response-memory cost.
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * await api.insertDatabaseData('customers', [
     *   { customerId: 'c-1', name: 'Acme' },
     * ]);
     */
  static insertDatabaseData(
      name: string,
      data: LooseObject<any>[],
      options?: DatabaseDataWriteOptions,
    ): Promise<DatabaseDataActionResponse>;

  /**
     * Creates missing rows and PATCHes only properties present in each conflicting row.
     * This is the default: omit unrelated properties rather than reading a full row first.
     * A present null clears a nullable property; an omitted or undefined property is unchanged.
     * For a non-nullable property, null uses its declared database default; without a default it fails.
     * Pass { patch: false } only for the legacy full-replacement conflict behavior.
     * Pass { return: false } to skip returned rows, or { onlyKeys: true } for keys only.
     * skipUnchanged: true skips identical supplied fields; include or exclude selects compared columns.
     * filter checks current target values and restricts updates only; new rows are inserted independently.
     * With either conditional option enabled, success counts handled inputs, affected counts actual writes,
     * and data contains only written rows. Excluded-only changes do not update any column.
     *
     * Notes:
     * - Low-code mutations execute atomically in one transaction within the remaining execution memory/time budget. An explicit caller transaction retains its configured timeout.
     * - REST/public SDK requests retain the 100,000-row limit per request.
     * - return defaults to true and includes full rows. return: false omits data; onlyKeys
     *   returns primary keys only. Returning full rows has a higher response-memory cost.
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * await api.upsertDatabaseData('customers', [
     *   { customerId: 'c-1', status: 'ACTIVE' },
     * ]);
     */
  static upsertDatabaseData(
      name: string,
      data: LooseObject<any>[],
      options?: DatabaseUpsertOptions,
    ): Promise<DatabaseDataActionResponse>;

  /**
     * PATCHes the row identified by its primary-key oldObject. newObject contains only
     * properties to change; omitted or undefined properties are unchanged, while null
     * explicitly clears a nullable property. Use updateDatabaseDataRequest for a
     * structured-filter bulk PATCH.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * await api.updateDatabaseData(
     *   'customers',
     *   { customerId: 'c-1' },
     *   { status: 'ACTIVE' },
     * );
     */
  static updateDatabaseData(
      name: string,
      oldObject: LooseObject<any>,
      newObject: LooseObject<any>,
    ): Promise<ResourceItem>;

  /**
     * Deletes an explicit list of rows identified by primary key.
     *
     * Notes:
     * - Low-code mutations execute atomically in one transaction within the remaining execution memory/time budget. An explicit caller transaction retains its configured timeout.
     * - REST/public SDK requests retain the 100,000-row limit per request.
     * - Prefer deleteDatabaseDataRequest() when the rows can be described by a filter;
     *   it avoids loading and transferring every matching primary key to the runtime.
     * - Managed database structured reads and mutations accept up to 65,535 bound parameters per
     *   compiled statement, with no separate filter-node or array-value count limit.
     *   Application guards still enforce
     *   8 MiB of serialized query input and 16 nested filter levels.
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * await api.deleteDatabaseData('customers', [
     *   { customerId: 'c-1' },
     * ]);
     */
  static deleteDatabaseData(name: string, data: LooseObject<any>[]): Promise<any>;

  /**
     * Bulk-updates rows matched by an advanced structured filter.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * await api.updateDatabaseDataRequest(
     *   'customers',
     *   { filter: { field: 'status', op: 'eq', value: 'NEW' } },
     *   { status: 'PROCESSED' },
     * );
     */
  static updateDatabaseDataRequest(
      name: string,
      request: DatabaseMutationRequest,
      payload: DatabaseUpdateData,
      options?: { return?: boolean; onlyKeys?: boolean },
    ): Promise<{ success: number; elapsed: number; data?: any }>;

  /**
     * Bulk-deletes rows matched by an advanced structured filter.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * await api.deleteDatabaseDataRequest('customers', {
     *   filter: { field: 'archivedAt', op: 'isNotNull' },
     * });
     */
  static deleteDatabaseDataRequest(
      name: string,
      request: DatabaseMutationRequest,
      options?: { return?: boolean; onlyKeys?: boolean },
    ): Promise<{ success: number; elapsed: number; data?: any }>;

  /**
     * Raw SQL: exactly one SELECT/WITH in a READ ONLY transaction; no mutating CTEs
     * or multiple statements. Parameterize values. Requires current INSTANCE_ADMIN
     * on the effective executor: saved Endpoint/Job policy, or authenticated caller
     * for direct Sandbox/MCP. currentUser grants no permissions. Typed/ORM helpers
     * retain resource ACLs. For writes use insert/upsert/update/delete or transactionDatabase.
     * @deprecatedAlias Use instance.query(sql, params).
     */
  static queryDatabase(query: string, params?: any[]): Promise<any>;

  /**
     * Business identity, not authority. Endpoint default: caller, including non-platform
     * users; instance/Endpoint policy may select EXECUTION_ACCOUNT. Jobs: captured executor.
     * Anonymous: null. avatar: Storage entry ID, not signed URL.
     */
  static currentUser(): LoggedUser | null;

  /** Separate caller/executor; anonymous caller/currentUser: null. */
  static invocationContext(): { isAnonymous: boolean; authenticated: boolean; caller: LoggedUser | null; currentUser: LoggedUser | null; executor: { userId: string; serviceAccount: boolean } | null };

  /**
     * Returns true when this execution restricts platform writes (readOnly: true).
     *
     * Example:
     * const restricted = api.isDebug();
     */
  static isDebug(): boolean;

  /**
     * Reads execution-scoped in-memory cache. Returns a detached mutable copy by
     * default, or the same value when written with `{ reference: true }`.
     * Missing keys return `undefined`. Entries never cross execution boundaries.
     *
     * Example:
     * const token = api.getCache('token');
     */
  static getCache(key: string): any;

  /**
     * Writes execution-scoped in-memory cache. Copies the value by default.
     * `{ reference: true }` retains the same object: later mutations of the input
     * or returned value change the cached value. Use only for intentional reuse
     * within this execution; refresh or overwrite after a write to the source.
     *
     * Example:
     * api.setCache('token', 'abc');
     * api.setCache('rows', rows, { reference: true });
     */
  static setCache(key: string, value: any, options?: { reference?: boolean }): void;

  /**
   * Returns the current execution context.
   *
   * Example:
   * const ctx = api.getContext();
   */
  static getContext(): Context;

  /**
     * Returns a snapshot of error logs collected so far in this execution.
     * Each call reads the current host collection; modifying the returned array does not clear host errors.
     *
     * Example:
     * const errors = api.getErrors();
     */
  static getErrors(): ProcessLog[];

  /**
     * Returns the UUID that identifies the current low-code execution.
     * For durable jobs this is the job id. Endpoint and Sandbox executions
     * receive an independent execution UUID while retaining their operation id
     * for distributed request tracing.
     *
     * Example:
     * const executionId = api.getExecutionId();
     */
  static getExecutionId(): string;

  /**
     * Returns the current operation id.
     *
     * Example:
     * const op = api.getOperationId();
     */
  static getOperationId(): string;

  /**
   * Executes another active component in the managed RevoEngine runtime and returns its execution result.
   *
   * Notes:
   * - Supports CODE_JS, CODE_TS, and CUSTOM_NODEJS components.
   * - CODE_JS and CODE_TS run in a fresh isolated execution on the current host by default.
   * - Set options.executionHost to "remote" to use the separate Sandbox host.
   * - CUSTOM_NODEJS runs in its governed RevoEngine component environment.
   * - If timeoutMs is omitted, the child receives the parent execution's remaining timeout budget.
   * - A larger timeoutMs is clamped to that remaining budget.
   * - Nesting is limited to five levels across local, remote and custom component calls.
   * - At least 1 second of parent budget is required for remote Sandbox calls.
   * - Promise.all() starts independent child component executions.
   *
   * Example:
   * const [pricing, taxes] = await Promise.all([
   *   api.executeComponent({ componentId: pricingComponentId, inputs: { customerId }, timeoutMs: 9000 }),
   *   api.executeComponent({ componentId: taxComponentId, inputs: { customerId }, timeoutMs: 9000 }),
   * ]);
   */
  static executeComponent<T = LooseObject<any>>(
      request: ComponentExecuteRequest,
    ): Promise<ComponentExecuteResult<T>>;

  /**
     * Returns the current execution payload.
     *
     * Notes:
     * - Endpoint Components receive an ENDPOINT trigger with method, path,
     *   parameters, query, headers and the request body as input.
     * - Endpoint Components can use the top-level requestTarget for URL-bound signatures.
     *   It preserves the encoded path and the exact query. The absolute URL is present
     *   when RUN can resolve an admitted origin. Sensitive query keys suppress both
     *   the exact query and the absolute URL.
     * - Jobs receive EVENT, SCHEDULE, REQUEST or EXECUTION trigger entries.
     *   Single Event Jobs retain deprecated top-level type and message for
     *   existing components. Small Job snapshots contain full
     *   entries with deferred: false. Larger snapshots use deferred: true.
     *   walkTriggers() reads full entries in order without changing the snapshot.
     * - Event and Schedule input is on each trigger entry. templateInputs contains
     *   the Job Template defaults for these Jobs.
     * - REQUEST and EXECUTION entries carry the explicit run input. The direct-run
     *   templateInputs overlay is retained for existing components.
     * - Passing a name returns a single top-level property.
     * - $widget contains host-owned interactive widget state. It is optional in
     *   the complete input; input('$widget') returns null when absent.
     *
     * Example:
     * const endpoint = api.input().triggers?.find(trigger => trigger.triggerType === 'ENDPOINT');
     * const customerId = endpoint?.parameters.customerId;
     */
  static input(name: '$widget'): WidgetContextInterface | null;

  /** Returns the current input; $widget is optional and owned by the widget host. */
  static input(name?: string): Input;

  /**
     * Yield complete trigger entries in admission order, one at a time.
     * @localOnly Available in native low-code.
     */
  static walkTriggers(): AsyncIterable<ExecutionTrigger>;

  /**
     * Adds a log entry.
     *
     * Limits:
     * - INFO and DEBUG share a budget of 100 emitted entries in Endpoint executions,
     *   or 10,000 in Processor and Sandbox executions, including streaming Sandbox.
     * - WARN and ERROR each have a separate budget of 100 emitted entries.
     * - Error evidence remains in the execution result even after emission is
     *   limited: a bounded sample retains the first errors and the most recent one.
     * - Sampled-out messages are counted by level. A bounded aggregate appears when
     *   sampling starts, on further activity at most once per minute, and on final
     *   telemetry when counts changed. Other API methods do not consume this budget.
     * - Streaming Sandbox sends entries to its active SSE stream, which also has a
     *   backpressure queue limit.
     *
     * Example:
     * api.log(
     *   { message: 'Call finished', args: { status: 200 } },
     *   'INFO',
     *   120,
     * );
     */
  static log(
      log: string | LogInterface,
      type?: 'ERROR' | 'WARN' | 'INFO' | 'DEBUG',
      duration?: number,
      time?: string,
    ): void;

  /**
     * Stops execution early without marking it as a sandbox failure.
     *
     * Example:
     * if (!enabled) {
     *   api.exit();
     * }
     */
  static exit(): void;

  /**
     * Stores an HTTP-style response and aborts execution.
     *
     * Notes:
     * - Reserved 502 and 503 codes are not allowed from Endpoint user code.
     *
     * Example:
     * api.throw(400, { message: 'customerId is required' });
     */
  static throw(code: number, body?: any): void;

  /**
     * Returns the current instance id.
     *
     * Example:
     * const instanceId = api.getCurrentInstance();
     */
  static getCurrentInstance(): string;

  /**
     * Reads data from platform-managed sources using legacy query syntax.
     * @deprecatedInMonaco For new code use instance.select with structured filters, including from: { resource: 'Logs' } for runtime logs. Verify both execution identities before migrating existing calls.
     */
  static getInstanceData(
      dataSource:
        | 'Users'
        | 'Groups'
        | 'RoleGroups'
        | 'Keys'
        | 'Secrets'
        | 'SecretsData'
        | 'Templates'
        | 'Events'
        | 'Schedule'
        | 'Jobs'
        | 'Webhooks'
        | 'Components'
        | 'Logs'
        | 'EventsHistory'
        | 'Endpoints'
        | 'Databases'
        | 'DatabaseData',
      request?: InstanceData,
    ): Promise<any>;

  /**
     * Returns public instance metadata.
     *
     * Example:
     * const details = api.getInstanceDetails();
     */
  static getInstanceDetails(): InstanceDetails;

  /**
     * Publishes a realtime message.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     * - Currently only the 'ALL' channel is supported.
     *
     * Example:
     * await api.publishMessage('ALL', { state: 'started' });
     */
  static publishMessage(channel: string, message: any): Promise<void>;

  /**
     * Reads instance-scoped cache.
     *
     * Example:
     * const state = await api.getInstanceCache('sync:state');
     */
  static getInstanceCache(key: string): Promise<any>;

  /**
     * Writes instance-scoped cache.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * await api.setInstanceCache('sync:state', { step: 'loading' }, 300);
     */
  static setInstanceCache(
      key: string,
      value: any,
      seconds?: number,
    ): Promise<void>;

  /**
     * Writes instance-scoped cache only when the key does not exist.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * const created = await api.setInstanceCacheIfNotExists('sync:state', { step: 'queued' }, 300);
     */
  static setInstanceCacheIfNotExists(
      key: string,
      value: any,
      seconds?: number,
    ): Promise<boolean>;

  /**
     * Reads a cache key or stores the fallback value atomically if it is missing.
     *
     * Example:
     * const state = await api.getOrSetInstanceCache('sync:state', { step: 'queued' }, 300);
     */
  static getOrSetInstanceCache(
      key: string,
      value: any,
      seconds?: number,
    ): Promise<any>;

  /**
     * Removes cache keys.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * await api.removeInstanceCache('sync:*', true);
     */
  static removeInstanceCache(key: string, wildcard?: boolean): Promise<void>;

  /**
     * Checks whether an instance cache key exists.
     *
     * Example:
     * const exists = await api.existsInstanceCache('sync:state');
     */
  static existsInstanceCache(key: string): Promise<boolean>;

  /**
     * Makes a cache key persistent.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * await api.persistInstanceCache('sync:state');
     */
  static persistInstanceCache(key: string): Promise<void>;

  /**
     * Sets cache TTL in seconds.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * await api.expireInstanceCache('sync:state', 600);
     */
  static expireInstanceCache(key: string, ttl: number): Promise<void>;

  /**
     * Returns cache TTL in seconds, 0 for no expiry, or null when the key does not exist.
     *
     * Example:
     * const ttl = await api.getExpireInstanceCache('sync:state');
     */
  static getExpireInstanceCache(key: string): Promise<number | null>;

  /**
     * Lists instance cache keys by prefix or pattern.
     *
     * Example:
     * const keys = await api.listInstanceCache('sync:*');
     */
  static listInstanceCache(key: string): Promise<string[]>;

  /**
     * Atomically increments an integer cache key.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     * - 'by' must be an integer.
     *
     * Example:
     * const count = await api.incrementInstanceCache('sync:counter', 1, 300);
     */
  static incrementInstanceCache(
      key: string,
      by?: number,
      seconds?: number,
    ): Promise<number>;

  /**
     * Atomically decrements an integer cache key.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     * - 'by' must be an integer.
     *
     * Example:
     * const count = await api.decrementInstanceCache('sync:counter');
     */
  static decrementInstanceCache(
      key: string,
      by?: number,
      seconds?: number,
    ): Promise<number>;

  /**
     * Atomically updates a cache key only when the current value matches 'expected'.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * const swapped = await api.compareAndSetInstanceCache('sync:state', { step: 'queued' }, { step: 'running' }, 300);
     */
  static compareAndSetInstanceCache(
      key: string,
      expected: any,
      value: any,
      seconds?: number,
    ): Promise<boolean>;

  /**
   * Acquires a durable instance-scoped idempotency key.
   *
   * Notes:
   * - Cache outages do not remove duplicate protection; durable storage failure rejects admission.
   * - Unavailable with readOnly: true; throws READ_ONLY_OPERATION_FORBIDDEN.
   *
   * Example:
   * const first = await api.acquireIdempotencyKey('orders:123', 600, { state: 'running' });
   */
  static acquireIdempotencyKey(
      key: string,
      ttl: number,
      value?: any,
    ): Promise<boolean>;

  /**
     * Reads stored idempotency metadata.
     *
     * Example:
     * const current = await api.getIdempotencyKey('orders:123');
     */
  static getIdempotencyKey(key: string): Promise<any>;

  /**
     * Deletes an idempotency key unconditionally, allowing another attempt to acquire it.
     *
     * Notes:
     * - This does not roll back business effects and does not check an ownership token.
     * - Release for retry only when no business effect occurred (or rollback is confirmed),
     *   and the key still belongs to this attempt. Retain it when the outcome is uncertain.
     * - Never release in a generic catch/finally merely because processing threw or timed out:
     *   a partial effect or committed operation could then be executed twice.
     * - A late cleanup after TTL expiry may delete a key acquired by another worker.
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * // This attempt acquired the key, no business operation started, and the key has not expired.
     * await api.releaseIdempotencyKey('orders:123');
     */
  static releaseIdempotencyKey(key: string): Promise<void>;

  /**
     * Acquires an instance-scoped concurrency token.
     *
     * Notes:
     * - Returns whether admission succeeded; ttl is in seconds.
     * - Each successful admission acquires one slot. Release it exactly once with releaseConcurrencyLimit.
     * - Stored durably per instance with a separate owner and expiry for each admitted slot.
     * - Without leaseOwnerId, release through the same runtime invocation that acquired the slot.
     * - For separate SDK requests, pass a unique leaseOwnerId for this execution to acquisition and release.
     *   Reusing that owner renews neither its TTL nor business idempotency. Finish before TTL.
     * - Durable storage unavailability throws before admission; an optional cache is not required.
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * const locked = await api.concurrencyLimit('sync:customers', 1, 300);
     */
  static concurrencyLimit(
      key: string,
      limit: number,
      ttl: number,
      leaseOwnerId?: string,
    ): Promise<boolean>;

  /**
     * Acquires an instance-scoped rate-limit token.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * const allowed = await api.rateLimit('outbound:crm', 10, 60);
     */
  static rateLimit(key: string, limit: number, ttl: number): Promise<boolean>;

  /**
     * Resets the entire rate-limit key, including all consumed tokens.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * await api.releaseRateLimit('outbound:crm');
     */
  static releaseRateLimit(key: string): Promise<void>;

  /**
     * Atomically releases one acquired concurrency slot, preserving slots held by other workers.
     *
     * Notes:
     * - Releases only a slot acquired by this runtime invocation; a missing local ownership token is a no-op.
     * - For a slot acquired with leaseOwnerId, pass that same owner to release it from another SDK request.
     * - Call exactly once after a successful admission; do not release after admission returned false.
     * - Owner fencing prevents late cleanup from releasing a slot acquired by another invocation.
     * - Each invocation may acquire several slots; each release consumes one of its own tokens.
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * // In the same runtime invocation, once for each successful admission.
     * await api.releaseConcurrencyLimit('sync:customers');
     */
  static releaseConcurrencyLimit(key: string, leaseOwnerId?: string): Promise<void>;

  /**
     * Schedules a custom event.
     * Matches active definitions by `custom: true` and the uppercase event type.
     * No implicit CUSTOM_ prefix is added. Native events can only be replayed from history.
     * The message can use up to 1 MiB of serialized UTF-8 JSON. Store larger data in Storage and pass a reference.
     * For data over 1 MiB, prefer a finalized file in a restricted Explorer folder.
     * Pass its `storageEntryId` and filter fields in `message`. Give the Job execution
     * account read access and retain the file through the scheduled run and retries.
     * Returns an event ID after the event and its delivery intent are committed.
     * Queue delivery and target execution continue asynchronously.
     *
     * Notes:
     * - Use the options object's `scheduleFor`; legacy delay properties are ignored.
     * - New code should use `scheduleFor` with a Date, ISO 8601 date-time, or Unix timestamp in milliseconds.
     * - The absolute time cannot be in the past or more than 30 days ahead.
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * const eventId = await api.triggerEvent(
     *   'customer_sync',
     *   { customerId: 'c-1' },
     *   {
     *     scheduleFor: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
     *     metadata: { correlationId: 'sync-123' },
     *   },
     * );
     */
  static triggerEvent(
      name: string,
      message: any,
      options?: TriggerEventOptions,
    ): Promise<string>;

  /**
     * Schedules a Job Template using the compatibility contract. Per-run values
     * overlay the saved values in api.input().templateInputs.
     * Use options.scheduleFor to schedule up to 30 days ahead.
     */
  static triggerTarget(
      targetType: 'JOB_TEMPLATE',
      targetId: string,
      templateInputs?: Record<string, JsonValue>,
      options?: AutomationScheduleOptions,
    ): Promise<string>;

  /** Schedules an Agent using its existing input object. Use options.scheduleFor to run later. */
  static triggerTarget(
      targetType: 'AGENT',
      targetId: string,
      input?: Record<string, JsonValue>,
      options?: AutomationScheduleOptions,
    ): Promise<string>;

  /** Accepts a target type selected at runtime with the same compatibility inputs. */
  static triggerTarget(
      targetType: ExecutionTargetType,
      targetId: string,
      input?: Record<string, JsonValue>,
      options?: AutomationScheduleOptions,
    ): Promise<string>;

  /**
     * Schedules an active Job Template by exact ID or unique name. Read the run
     * trigger from api.input().triggers and the saved defaults from templateInputs.
     * Use options.scheduleFor to schedule up to 30 days ahead.
     * Unavailable with readOnly: true.
     *
     * Example:
     * const jobId = await api.triggerJob('Export', {
     *   input: { orderId: 'order-1' },
     *   type: 'EXPORT_REQUESTED',
     *   message: { format: 'xlsx' },
     *   metadata: { source: 'orders' },
     * }, { scheduleFor: Date.now() + 300_000 });
     */
  static triggerJob(
      templateIdOrName: string,
      trigger?: JobRunTrigger,
      options?: AutomationScheduleOptions,
    ): Promise<string>;

  /**
     * Atomically accepts 1–100 Job requests within a 5 MiB serialized request budget.
     * Returns Job IDs in input order after durable acceptance. Reuse the same required
     * idempotencyKey and payload to recover the original IDs; changed payload conflicts.
     */
  static triggerJobs(items: JobTriggerItem[], options: { idempotencyKey: string }): Promise<string[]>;

  /**
     * Commits a webhook for delivery and returns its ID. Delivery runs asynchronously.
     * An optional idempotencyKey of up to 256 UTF-8 bytes recovers the original ID for
     * the same request. Reusing the key with different input is a conflict.
     *
     * Notes:
     * - Pass `{ scheduleFor }`; the maximum horizon is 30 days.
     * - Retired positional date and relative-delay arguments are ignored.
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * const webhookId = await api.triggerWebhook({
     *   request: {
     *     url: 'https://example.com/hook',
     *     method: 'POST',
     *     body: { ok: true },
     *   },
     * }, {
     *   scheduleFor: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
     * });
     */
  static triggerWebhook(
      webhook: WebhookInput & { idempotencyKey?: string },
      options?: AutomationScheduleOptions,
    ): Promise<string>;

  /** Atomically stage a non-empty array of webhooks. Transfer and writes are batched internally. IDs are returned in input order after commit. Each webhook is limited to 1 MiB. */
  static triggerWebhooks(items: { webhook: WebhookInput & { idempotencyKey?: string }; options?: AutomationScheduleOptions }[]): Promise<string[]>;

  /** Cancel by jobIds OR a non-empty platform filter. Unavailable with `readOnly: true` (throws an error).
     * Returns a durable operation over frozen IDs; counters describe requests processed, not downstream completion.
     * Example:
     * const operation = await api.cancelJobs({ filter: { field: 'status', op: 'eq', value: 'SCHEDULED' } });
     */
  static cancelJobs(input: JobsBulkInput): Promise<AutomationOperation>;

  /** Retry ERROR/CANCELLED jobs by jobIds OR a non-empty platform filter. Creates new attempts from saved inputs. Unavailable with `readOnly: true` (throws an error).
     * Example:
     * const operation = await api.retryJobs({ filter: { field: 'status', op: 'eq', value: 'ERROR' } });
     */
  static retryJobs(input: JobsBulkInput): Promise<AutomationOperation>;

  /** Delete by jobIds OR a non-empty platform filter. Unavailable with `readOnly: true` (throws an error). Returns a durable operation with progress and per-item outcomes.
     * Example:
     * const operation = await api.deleteJobs({ filter: { field: 'status', op: 'eq', value: 'FINISHED' } });
     */
  static deleteJobs(input: JobsBulkInput): Promise<AutomationOperation>;

  /** Cancel by webhookIds OR a non-empty platform filter. Unavailable with `readOnly: true` (throws an error). Returns a durable operation with progress and per-item outcomes.
     * Example:
     * const operation = await api.cancelWebhooks({ filter: { field: 'status', op: 'eq', value: 'SCHEDULED' } });
     */
  static cancelWebhooks(input: WebhooksBulkInput): Promise<AutomationOperation>;

  /** Retry ERROR/CANCELLED webhooks by webhookIds OR a non-empty platform filter. requestPatch supplies replacements; masked original values are unavailable. Unavailable with `readOnly: true` (throws an error).
     * Example:
     * const operation = await api.retryWebhooks({ filter: { field: 'status', op: 'eq', value: 'ERROR' } });
     */
  static retryWebhooks(input: WebhooksBulkInput): Promise<AutomationOperation>;

  /** Delete by webhookIds OR a non-empty platform filter. Unavailable with `readOnly: true` (throws an error). Returns a durable operation with progress and per-item outcomes.
     * Example:
     * const operation = await api.deleteWebhooks({ filter: { field: 'status', op: 'eq', value: 'FINISHED' } });
     */
  static deleteWebhooks(input: WebhooksBulkInput): Promise<AutomationOperation>;

  /** Preview is advisory; submit freezes a fresh selection. No request bodies are returned. */
  static previewAutomationOperation(resource: 'jobs' | 'webhooks', action: 'cancel' | 'retry' | 'delete', input: JobsBulkInput | WebhooksBulkInput): Promise<{ matched: number; eligible: number }>;

  /** Read the durable operation and its progress. Counters describe requests processed, not downstream completion.
     * Example:
     * const operation = await api.getAutomationOperation(input.operationId);
     */
  static getAutomationOperation(operationId: string): Promise<AutomationOperation>;

  /** Read a page of safe per-item outcomes without saved request bodies. Pass nextCursor as after to read the next page.
     * Example:
     * const page = await api.getAutomationOperationItems(input.operationId);
     */
  static getAutomationOperationItems(operationId: string, after?: string): Promise<{ data: Array<{ resourceId: string; status: string; resultId: string | null; errorCode: string | null }>; nextCursor: string | null }>;

  /** @localOnly V8 only. The initial await resolves after response headers. */
  static httpCall(config: HttpRequestInterface, options: Omit<HttpRequestOptionsInterface, 'responseType' | 'target'> & {
      responseType: 'stream'; streamFormat: 'sse'; timeout?: number; proxy?: false;
    }): Promise<HttpStreamResponse<HttpSseEvent>>;

  /** @localOnly V8 only. break and close() release the upstream request. */
  static httpCall(config: HttpRequestInterface, options: Omit<HttpRequestOptionsInterface, 'responseType' | 'target'> & {
      responseType: 'stream'; streamFormat?: 'bytes'; timeout?: number; proxy?: false;
    }): Promise<HttpStreamResponse<Uint8Array>>;

  /** Stores only 2xx bodies and returns after finalization; other statuses return bounded diagnostic text. */
  static httpCall(config: HttpRequestInterface, options: HttpRequestOptionsInterface & { responseType: 'storage'; target: HttpStorageTargetRef; timeout?: number; proxy?: boolean }): Promise<{
      status: number; statusText: string; time: number; headers: LooseObject<string | string[]>;
      revo?: HttpRevoResponseScope;
      request: { config: HttpRequestInterface; options: HttpRequestOptionsInterface };
    } & ({ data: undefined; storage: { session: StorageUploadSession; entry: StorageEntryView } } | { data: string; storage?: undefined })>;

  /**
     * Performs an outbound HTTP request.
     *
     * Notes:
     * - External HTTP calls execute in both modes; non-GET requests to Revo hosts require `readOnly: false`.
     * - Saving an HTTP response to a Storage target requires `readOnly: false` and fails before transport in restricted mode.
     * - Supports proxy mode, form-data, Storage streaming, and optional current credentials.
     * - Proxy mode supports JSON/text/buffer requests, Storage sources/targets, and json/text/buffer/storage responses. Public stream/SSE, document responses, multipart and currentCredentials remain unsupported through proxy. Check response.status explicitly; upstream HTTP error statuses do not throw, while proxy transport failures do.
     * - The `buffer` format is limited to 16 MiB in each direction in both direct and proxy mode. Responses are limited after decompression. Use Storage for larger transfers or a direct HTTP stream for larger responses.
     * - Use `source: { storageEntryId }` when streaming an Explorer Storage file into an HTTP request.
     * - Use `target: { name, ... }` or `target: { storageEntryId, replace: true }` when streaming an HTTP response into Explorer Storage.
     * - `source` and `target` may be used together to stream a Storage entry through an external conversion API and save its response into Storage.
     * - For multipart requests, put `formData` on the first config argument. Use one empty part with `source`, or put `storageEntryId` directly on each binary `formData` part.
     * - With proxy: true, the proxy calls the provider through the dedicated egress network and uploads successful response bytes directly to an authorized Storage upload URL. Runtime verifies upload metadata and finalizes; file bytes do not pass through runtime.
     * - HTTP Storage targets use one managed direct upload and are finalized automatically. Use `storage.createUploadSession` plus `storage.uploadPart` for resumable/chunked session workflows.
     * - Use `requestType: 'storage'` for a Storage source and `responseType: 'storage'` for a Storage target. These formats are independent.
     * - `target: { storageUploadSessionId }` fills and finalizes an existing active empty direct session, preserving its stored settings.
     * - Only 2xx responses are saved; other statuses return at most 64 KiB of diagnostic text. Legacy Files and nested Storage references are rejected.
     * - Recognized Revo responses expose `revo.sameInstance`. Published custom
     *   domain paths are eligible when both the route and response confirm the
     *   target instance. `x-revo-oid` is returned only when `revo.sameInstance`
     *   is true. Cross-instance and unconfirmed Revo headers are removed.
     *   Recognition leaves request authentication to the caller.
     * - `response.data` is `undefined` when the response is stored; use `response.storage.entry` after successful finalization.
     * - For text files, prefer `computeStats: 'sync'` on the storage target so line stats are immediately available after finalize.
     * - JSON is the default request and response format. Explicit `requestType: 'json'` is valid for every supported HTTP method and, without proxy, may be combined with any supported response type because it does not declare a request body.
     *
     * Example:
     * const response = await api.httpCall(
     *   {
     *     url: 'https://example.com/customers',
     *     method: 'POST',
     *     data: { customerId: 'customer-1' },
     *   },
     *   {
     *     requestType: 'json',
     *     responseType: 'json',
     *     timeout: 15000,
     *   },
     * );
     *
     * Example (Multipart request with one Storage file):
     * const response = await api.httpCall(
     *   {
     *     url: 'https://example.com/upload',
     *     method: 'POST',
     *     formData: [
     *       { key: 'description', value: 'Contract' },
     *       { key: 'file' },
     *     ],
     *   },
     *   {
     *     requestType: 'form-data',
     *     source: { storageEntryId },
     *   },
     * );
     *
     * Example (Multipart request with multiple Storage files):
     * const response = await api.httpCall(
     *   {
     *     url: 'https://example.com/merge',
     *     method: 'POST',
     *     formData: [
     *       { key: 'contract', storageEntryId: contractEntryId },
     *       { key: 'attachments', storageEntryId: attachmentsEntryId },
     *     ],
     *   },
     *   { requestType: 'form-data' },
     * );
     *
     * Example (Storage response stream):
     * const response = await api.httpCall(
     *   { url: 'https://example.com/report.csv', method: 'GET' },
     *   {
     *     responseType: 'storage',
     *     target: {
     *       name: 'report.csv',
     *       contentTypeHint: 'text/csv',
     *       computeStats: 'sync',
     *     },
     *   },
     * );
     *
     * Example (Storage request stream):
     * await api.httpCall(
     *   { url: 'https://example.com/import', method: 'POST' },
     *   { requestType: 'storage', source: { storageEntryId } },
     * );
     *
     * Example (Storage conversion):
     * await api.httpCall(
     *   { url: 'https://example.com/convert', method: 'POST' },
     *   {
     *     requestType: 'storage',
     *     source: { storageEntryId: sourceEntryId },
     *     responseType: 'storage',
     *     target: { name: 'converted.pdf', contentTypeHint: 'application/pdf' },
     *   },
     * );
     */
  static httpCall(
      config: HttpRequestInterface,
      options?: HttpRequestOptionsInterface & {
        timeout?: number;
        proxy?: boolean;
      },
    ): Promise<{
      status: number;
      statusText: string;
      time: number;
      headers: LooseObject<string | string[]>;
      revo?: HttpRevoResponseScope;
      data: any;
      storage?: { session: StorageUploadSession; entry: StorageEntryView };
      request: {
        config: HttpRequestInterface & { timeout?: number };
        options: HttpRequestOptionsInterface & {
          timeout?: number;
          proxy?: boolean;
        };
      };
    }>;
}

declare class storage {
  /**
     * Lists files and folders from the default `explorer` namespace.
     *
     * Example:
     * const listing = await storage.explore({ parentStorageEntryId: folderId });
     */
  static explore(query?: StorageExploreRequest): Promise<StorageExploreResult>;

  static explore(namespace: string, query?: StorageExploreRequest): Promise<StorageExploreResult>;

  /**
     * Matches each active folder segment case-insensitively from the `explorer` root by default.
     * Outer slashes are optional. Missing, inaccessible or inactive segments fail without writes.
     *
     * Example:
     * const folder = await storage.resolveFolderPath('exports/daily');
     */
  static resolveFolderPath(path: string): Promise<StorageEntryView>;

  static resolveFolderPath(path: string, namespace: string): Promise<StorageEntryView>;

  /**
     * Ensures a folder path. ACL options apply only to new segments. Throws if `readOnly: true`.
     *
     * Example:
     * const folder = await storage.ensureFolderPath('exports/daily', {
     *   restricted: true,
     * });
     */
  static ensureFolderPath(
      path: string,
      options?: StorageEnsureFolderPathOptions,
    ): Promise<StorageEntryView>;

  static ensureFolderPath(
      path: string,
      options: StorageEnsureFolderPathOptions | undefined,
      namespace: string,
    ): Promise<StorageEntryView>;

  /**
     * Reads file metadata by globally unique entry ID or explicit namespace.
     *
     * Example:
     * const file = await storage.getFile(storageEntryId);
     */
  static getFile(
      storageEntryId: string,
      includeDeleted?: boolean,
    ): Promise<StorageEntryView>;

  static getFile(
      namespace: string,
      storageEntryId: string,
      includeDeleted?: boolean,
    ): Promise<StorageEntryView>;

  /**
     * Reads storage file content.
     *
     * Notes:
     * - CSV/TSV, XLSX, NDJSON/JSONL, JSON arrays, and XML return structured pages with rows, headers, columns, and a cursor. Detection uses MIME or the supported file extension; XML requires recordPath.
     * - Logical reads decode one gzip layer and use the inner format. Cold gzip reads require preparation if either stored or decoded data exceeds 256 MiB. `buffer: true` returns the stored archive bytes and uses stored-byte ranges.
     * - mode: "lines" returns physical string lines, including headers and the final empty line; encoding and separator are detected or overridden.
     * - CSV dialect options include encoding, delimiter, recordDelimiter, headerRow, quote and escape. quote: false keeps quotes/backslashes literal and ignores escape.
     * - maxRecordBytes defaults to 64 MiB per logical CSV record, independently of page/callback sizes. Oversized or malformed records reject indexing with STORAGE_CSV_INVALID before rows are returned. Wrong-width records also reject by default; onError: "skipRow" skips them with csvReport diagnostics.
     * - CSV errors include errorCount, at most 100 safe location diagnostics and diagnosticsTruncated; no raw row/cell values. Physical counters are distinct from logical rowCount.
     * - Other text file batch reads reuse cached line stats and auto-build them if missing.
     * - Binary reads return a base64 string.
     * - Direct binary reads are limited to 10 MiB unless you request a ranged buffer.
     *
     * Example:
     * const page = await storage.getFileData(storageEntryId, { sheet: 'Cennik' });
     */
  static getFileData(
      storageEntryId: string,
      options?: StorageFileReadOptions,
    ): Promise<StorageStructuredFileDataPage | string[] | string>;

  static getFileData(
      namespace: string,
      storageEntryId: string,
      options?: StorageFileReadOptions,
    ): Promise<StorageStructuredFileDataPage | string[] | string>;

  /**
     * Streams structured records from CSV/TSV, XLSX, NDJSON/JSONL, JSON arrays,
     * or record-oriented XML into awaited callbacks. Plain text, top-level JSON objects,
     * and binary files are not supported in record mode. mode: "lines" supports physical text lines without parsing CSV fields.
     * Gzip input uses the same logical records, including across concatenated gzip members.
     * Omitted take scans all rows. XLSX uses the first visible sheet by default;
     * XML requires recordPath.
     * Defaults: batchSize=2000, readBatchSize=100000; both accept 1–100,000.
     * Source changes or callback errors stop the scan. Invalid CSV syntax rejects indexing
     * with STORAGE_CSV_INVALID before the first business callback; diagnostics contain no raw data.
     * Keep only aggregates.
     *
     * @example
     * let processed = 0;
     * await storage.walkFileData(storageEntryId, {}, async (rows) => {
     *   processed += rows.length;
     * }, { fullScan: true });
     * return { processed };
     */
  static walkFileData<T = any>(
      storageEntryId: string,
      read: StorageWalkReadOptions,
      callback: (rows: T[], context: StorageWalkContext) => void | Promise<void>,
      options?: StorageWalkOptions,
    ): Promise<StorageWalkResult>;

  static walkFileData<T = any>(
      namespace: string,
      storageEntryId: string,
      read: StorageWalkReadOptions,
      callback: (rows: T[], context: StorageWalkContext) => void | Promise<void>,
      options?: StorageWalkOptions,
    ): Promise<StorageWalkResult>;

  /**
     * Builds reusable record or worksheet indexes and returns file statistics.
     * Gzip input returns the statistics of its decoded content.
     *
     * Notes:
     * - mode: "lines" builds a separate physical-line index with lineCount, map, batches, encoding and separator.
     * - CSV stats include physicalLineCount, blankLineCount and endsWithRecordDelimiter independently of logical rowCount.
     * - CSV dialect options include encoding, delimiter, recordDelimiter, headerRow, quote and escape. quote: false disables quoting and ignores escape.
     * - maxRecordBytes defaults to 64 MiB per logical record, independently of batch size. Invalid syntax or oversized records reject indexing with STORAGE_CSV_INVALID. Wrong source field counts reject by default; onError: "skipRow" skips them with csvReport diagnostics.
     * - The error contains errorCount, at most 100 location diagnostics and diagnosticsTruncated, never raw rows/cells; RecordTooLarge may report only the inspected prefix.
     * - physicalLineCount counts actual lines including headers, blank lines and multiline fields. Legacy lineCount retains the synthetic terminal empty line when present.
     * - Derived stats are cached on the storage entry metadata for later batch reads.
     *
     * Example:
     * const stats = await storage.getFileStats(storageEntryId, {
     *   separator: '\n',
     *   batchSize: 5000,
     * });
     */
  static getFileStats(
      storageEntryId: string,
      options?: StorageFileStatsOptions,
    ): Promise<StorageFileStats>;

  static getFileStats(
      namespace: string,
      storageEntryId: string,
      options?: StorageFileStatsOptions,
    ): Promise<StorageFileStats>;

  /**
     * Returns metadata for any storage entry. Without an explicit namespace the
     * entry is resolved by its globally unique id, matching the REST Storage API.
     *
     * Example:
     * const entry = await storage.getEntry(storageEntryId);
     */
  static getEntry(
      storageEntryId: string,
      includeDeleted?: boolean,
    ): Promise<StorageEntryView>;

  static getEntry(
      namespace: string,
      storageEntryId: string,
      includeDeleted?: boolean,
    ): Promise<StorageEntryView>;

  /**
     * Creates a folder in the default `explorer` namespace.
     *
     * Throws if `readOnly: true`.
     *
     * Example:
     * const folder = await storage.createFolder({ name: 'Exports' });
     */
  static createFolder(data: StorageFolderInput): Promise<StorageEntryView>;

  static createFolder(namespace: string, data: StorageFolderInput): Promise<StorageEntryView>;

  /**
     * Uploads a small object in one request in the default `explorer` namespace. Set `compress: true` to store it as gzip.
     * Omit `prepareForRead` for gzip-only writes. `'sync'` waits for a temporary indexed RAW copy, and `'async'` queues it.
     * Prepared copies expire after up to 24 hours and inherit access from the archive.
     *
     * Throws if `readOnly: true`.
     *
     * Example:
     * const file = await storage.putObject({
     *   name: 'summary.md',
     *   data: '# Daily summary',
     *   mimeType: 'text/markdown',
     *   computeStats: 'sync',
     * });
     */
  static putObject(data: StorageBinaryPutObjectInput): Promise<StorageEntryView>;

  static putObject(namespace: string, data: StorageBinaryPutObjectInput): Promise<StorageEntryView>;

  /**
     * Streams an existing file to a separate .gz file in the same folder.
     * Awaits publication within the current executor's limits. A retry with the
     * same idempotency key reuses the compression session. Omit the key to use
     * the current source generation as the retry identity.
     *
     * Example:
     * const gz = await storage.compress(file.storageEntryId, { idempotencyKey: 'daily-export-2026-11-10' });
     * const download = await storage.getDownload(gz.storageEntryId);
     */
  static compress(storageEntryId: string, options?: { idempotencyKey?: string }): Promise<StorageEntryView>;

  static compress(namespace: string, storageEntryId: string, options?: { idempotencyKey?: string }): Promise<StorageEntryView>;

  /**
     * Decode one gzip layer (including concatenated append members) and save a new Storage file.
     * Reusing the same request returns the finalized result. The source is retained and existing
     * destination files are never overwritten. By default the result is created beside the source.
     * Use parentStorageEntryId to select a folder or null for the namespace root.
     */
  static unpack(storageEntryId: string, options?: StorageUnpackOptions): Promise<StorageEntryView>;

  static unpack(namespace: string, storageEntryId: string, options?: StorageUnpackOptions): Promise<StorageEntryView>;

  /**
     * Opens an upload session for a file in the default `explorer` namespace.
     *
     * Notes:
     * - For caller Private: `storage.createUploadSession('private', input)`.
     *   Keep rows in execution; use complete `getFileData` headers.
     *   Return only finalized entry and readback verification.
     * - Throws if `readOnly: true`.
     * - A durable session reserves name/destination and records upload policy,
     *   ACL, retention, schema, and progress. Its readable Storage entry exists
     *   only at `FINALIZED`.
     * - `uploadMode` controls how bytes arrive. `direct` returns a temporary
     *   upload target for the complete file. `chunked` accepts caller-numbered
     *   parts. `incremental` assigns part numbers by default and also accepts an
     *   explicit number for repair. `writeMode` is independent: it controls only
     *   CSV/XLSX row materialization (`staged` or declared-schema `direct`).
     * - Set `compress: true` in any upload mode to publish one `.gz` file at
     *   gzip level 1. For byte parts, each part becomes a gzip member. For direct
     *   and structured uploads, Storage gzips the completed bytes. Send raw input.
     * - Optional `prepareForRead: 'sync' | 'async'` applies at finalization. It requires `compress: true`.
     *   Omit it to publish gzip only. Prepared copies expire after up to 24 hours.
     * - Use incremental sessions for append-style writes. Managed direct uploads are
     *   finalized automatically after Storage confirms the transfer; observe the
     *   session until `FINALIZED` and do not call `finalizeUploadSession` for that
     *   path. Explicitly finalize chunked and incremental sessions.
     * - Structured CSV/TSV and XLSX sessions default to `computeStats: 'sync'` so
     *   byte maps, row indexes, and file stats are ready after finalize. Text
     *   `text/*` upload sessions also default to `sync`; other binary sessions
     *   default to `none`. An explicit compute mode always overrides the
     *   default. The `staged` XLSX path may still persist its reusable index when
     *   `none` is explicit; structured `direct` with `none` skips it.
     *   Both default to `writeMode: 'staged'`.
     * - XLSX, CSV, and TSV share `schemaPolicy: { profile?, additionalProperties? }`
     *   plus `sheets[].table.columns[]`. CSV/TSV has one logical sheet. Column types
     *   are string, number, boolean, date, and object; object parses only a JSON
     *   object or array. The default fallback policy leaves an incompatible whole
     *   column as strings and records diagnostics without replacing cells with
     *   null. `profile: 'strict'` fails indexing on missing columns, invalid values,
     *   or sheet mismatches. `additionalProperties` independently controls extra
     *   source columns: `allow` retains, `strip` omits from structured rows, and
     *   `reject` fails indexing. The default is fallback + allow; strict defaults
     *   to reject. Use strict + strip when extra columns may appear but the
     *   declared layout and value types must match. The raw file remains available.
     * - Set `restricted: true` with explicit `users` and/or `groups` to define
     *   the finalized entry ACL. These relations may be changed later with
     *   `storage.updateEntry(...)`; `restricted: false` clears them.
     *   Use `writeMode: 'direct'` for configured CSV/XLSX row exports with a
     *   declared schema. For XLSX, declare every worksheet
     *   with a non-empty `table.columns` before appending; direct XLSX parts are
     *   row-only and cannot contain `cells`. Use the default `staged` mode when
     *   append requests can be retried, replaced, reordered, or need inferred
     *   columns, sparse cells, formulas, or dynamic worksheets.
     *   A single `sheets` part can append rows to multiple declared worksheets.
     *   Staged mode is the durable default for independent requests that may be
     *   retried, replaced, reordered, or use inferred columns, sparse cells,
     *   formulas, or dynamic worksheets.
     *
     * @example direct upload
     * const { session, upload } = await storage.createUploadSession({
     *   name: 'notes.txt', contentTypeHint: 'text/plain', uploadMode: 'direct',
     * });
     * return { sessionId: session.storageUploadSessionId, upload };
     * // The client uploads with upload.method/headers/uploadUrl, then polls the
     * // session. Managed direct uploads finalize automatically.
     *
     * @example declared-schema XLSX
     * const declared = await storage.createUploadSession({
     *   name: 'report.xlsx',
     *   contentTypeHint: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
     *   uploadMode: 'incremental', writeMode: 'direct',
     *   sheets: [{ name: 'Report', table: { columns: [
     *     { key: 'productId', header: 'Product ID' },
     *     { key: 'price', header: 'Price', type: 'number' },
     *   ] } }],
     * });
     * await storage.uploadPart(declared.session.storageUploadSessionId, {
     *   rows: [{ productId: 'P-1', price: 12.5 }],
     * });
     * // Append row-only parts according to the declared schema, then finalize.
     * const result = await storage.finalizeUploadSession(
     *   declared.session.storageUploadSessionId,
     * );
     *
     * Example (server-mediated row parts):
     * const upload = await storage.createUploadSession({
     *   name: 'report.xlsx',
     *   contentTypeHint: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
     *   uploadMode: 'incremental',
     *   sheets: [{ name: 'Report', table: { autoFilter: true } }],
     * });
     * await storage.uploadPart(upload.session.storageUploadSessionId, {
     *   rows: [{ productId: 'P-1', price: 12.5 }],
     * });
     * const result = await storage.finalizeUploadSession(
     *   upload.session.storageUploadSessionId,
     * );
     */
  static createUploadSession(
      data: StorageUploadSessionInput,
    ): Promise<{ session: StorageUploadSession; upload: StorageUploadTarget }>;

  static createUploadSession(
      namespace: string,
      data: StorageUploadSessionInput,
    ): Promise<{ session: StorageUploadSession; upload: StorageUploadTarget }>;

  /**
     * Extends the TTL for an active upload session.
     *
     * Notes:
     * - Throws if `readOnly: true`.
     * - uploadPart renews the durable session lease automatically; call this only across idle gaps.
     *
     * Example:
     * const session = await storage.extendUploadSession(storageUploadSessionId);
     */
  static extendUploadSession(
      storageUploadSessionId: string,
    ): Promise<StorageUploadSession>;

  static extendUploadSession(
      namespace: string,
      storageUploadSessionId: string,
    ): Promise<StorageUploadSession>;

  /**
     * Reads live XLSX indexing progress for an authorized direct upload session.
     * Counters and ETA describe the current stage. Unknown totals, percentages and estimates are null.
     * Returns null when no fresh snapshot exists. Use getUploadSession for durable completion.
     *
     * Example:
     * const progress = await storage.getUploadProgress(storageUploadSessionId);
     */
  static getUploadProgress(storageUploadSessionId: string): Promise<StorageUploadProgress | null>;

  /**
     * Reads session state and uploaded multipart byte ranges. Supports read-only execution.
     *
     * Example:
     * const state = await storage.getUploadSession(storageUploadSessionId);
     */
  static getUploadSession(
      storageUploadSessionId: string,
    ): Promise<StorageUploadSessionView>;

  static getUploadSession(
      namespace: string,
      storageUploadSessionId: string,
    ): Promise<StorageUploadSessionView>;

  /**
     * Uploads one part into an active multipart upload session.
     *
     * Notes:
     * - Throws if `readOnly: true`.
     * - Renews the durable session lease before processing and after committing the part.
     * - Accepted part manifests remain durable across worker restarts.
     *
     * Example:
     * await storage.uploadPart(storageUploadSessionId, 2, {
     *   data: nextChunk,
     *   dataEncoding: 'utf8',
     * });
     *
     * Example (incremental numbering):
     * await storage.uploadPart(storageUploadSessionId, {
     *   data: nextChunk,
     *   dataEncoding: 'utf8',
     * });
     *
     * Example (repair a specific multipart chunk):
     * await storage.uploadPart(storageUploadSessionId, 7, {
     *   data: repairedChunk,
     *   dataEncoding: 'utf8',
     * });
     */
  static uploadPart(
      storageUploadSessionId: string,
      partNumber: number | StorageBinaryUploadPartInput,
      data?: StorageBinaryUploadPartInput,
    ): Promise<StorageUploadPartResult>;

  static uploadPart(
      namespace: string,
      storageUploadSessionId: string,
      partNumber: number | StorageBinaryUploadPartInput,
      data?: StorageBinaryUploadPartInput,
    ): Promise<StorageUploadPartResult>;

  /**
     * Finalizes a chunked or incremental upload session and materializes the
     * Storage entry. Managed direct uploads finalize automatically and should be
     * observed with `getUploadSession()` instead of calling this method.
     *
     * Throws if `readOnly: true`.
     *
     * Example:
     * const result = await storage.finalizeUploadSession(storageUploadSessionId);
     */
  static finalizeUploadSession(
      storageUploadSessionId: string,
      data?: StorageUploadSessionFinalizeInput,
    ): Promise<{ session: StorageUploadSession; entry: StorageEntryView; fileStats?: StorageFileStats }>;

  static finalizeUploadSession(
      namespace: string,
      storageUploadSessionId: string,
      data?: StorageUploadSessionFinalizeInput,
    ): Promise<{ session: StorageUploadSession; entry: StorageEntryView; fileStats?: StorageFileStats }>;

  /**
     * Cancels an active upload session.
     *
     * Throws if `readOnly: true`.
     *
     * Example:
     * await storage.abortUploadSession(storageUploadSessionId);
     */
  static abortUploadSession(
      storageUploadSessionId: string,
    ): Promise<StorageUploadSession>;

  static abortUploadSession(
      namespace: string,
      storageUploadSessionId: string,
    ): Promise<StorageUploadSession>;

  /**
     * Updates mutable storage entry fields such as name, metadata, or ACLs.
     *
     * Throws if `readOnly: true`.
     *
     * Example:
     * const entry = await storage.updateEntry(storageEntryId, {
     *   name: 'report-final.csv',
     *   version: currentVersion,
     * });
     */
  static updateEntry(
      storageEntryId: string,
      data: StorageEntryUpdateInput,
    ): Promise<StorageEntryView>;

  static updateEntry(
      namespace: string,
      storageEntryId: string,
      data: StorageEntryUpdateInput,
    ): Promise<StorageEntryView>;

  /**
     * Moves an entry to another folder or registered Storage root.
     *
     * Throws if `readOnly: true`.
     *
     * Example:
     * const entry = await storage.moveEntry(storageEntryId, {
     *   parentStorageEntryId: destinationFolderId,
     *   version: currentVersion,
     * });
     */
  static moveEntry(
      storageEntryId: string,
      data: StorageEntryMoveInput,
    ): Promise<StorageEntryView>;

  static moveEntry(
      namespace: string,
      storageEntryId: string,
      data: StorageEntryMoveInput,
    ): Promise<StorageEntryView>;

  /**
     * Archives an entry without deleting its backing object.
     *
     * Throws if `readOnly: true`.
     *
     * Example:
     * const entry = await storage.archiveEntry(storageEntryId, { version: currentVersion });
     */
  static archiveEntry(
      storageEntryId: string,
      data: StorageVersionInput,
    ): Promise<StorageEntryView>;

  static archiveEntry(
      namespace: string,
      storageEntryId: string,
      data: StorageVersionInput,
    ): Promise<StorageEntryView>;

  /**
     * Restores an archived storage entry. Permanently deleted entries cannot be restored.
     *
     * Throws if `readOnly: true`.
     *
     * Example:
     * const entry = await storage.restoreEntry(storageEntryId, { version: currentVersion });
     */
  static restoreEntry(
      storageEntryId: string,
      data: StorageRestoreInput,
    ): Promise<StorageEntryView>;

  static restoreEntry(
      namespace: string,
      storageEntryId: string,
      data: StorageRestoreInput,
    ): Promise<StorageEntryView>;

  /**
     * Permanently deletes an archived storage entry and its backing objects.
     * Use archiveEntry for reversible removal and restoreEntry to undo an archive.
     *
     * Throws if `readOnly: true`.
     *
     * Example:
     * const entry = await storage.deleteEntry(storageEntryId, { version: currentVersion });
     */
  static deleteEntry(
      storageEntryId: string,
      data: StorageVersionInput,
    ): Promise<StorageEntryView>;

  static deleteEntry(
      namespace: string,
      storageEntryId: string,
      data: StorageVersionInput,
    ): Promise<StorageEntryView>;

  /**
     * Signs a download URL. Optional ttlSeconds is 1–604800 in whole seconds.
     * Omission uses the configured default. File retention can shorten the TTL.
     *
     * Example:
     * const download = await storage.getDownload(storageEntryId, false, 604800);
     */
  static getDownload(
      storageEntryId: string,
      preview?: boolean,
      ttlSeconds?: number,
    ): Promise<StorageDownload>;

  static getDownload(
      namespace: string,
      storageEntryId: string,
      preview?: boolean,
      ttlSeconds?: number,
    ): Promise<StorageDownload>;

  /**
     * Reads bounded text, JSON, XML, or PDF/DOCX text from Storage. PDF/DOCX
     * extraction is text-only, capped at 40,000 characters and 100 PDF pages,
     * with explicit extraction/truncation and possible-OCR metadata. Source input
     * is limited to 10 MiB; use getFileData for XLSX or record-oriented files.
     *
     * `format: 'text'` is the default and supports optional byte ranges.
     * Gzip input uses its decoded content for format detection, line windows and byte ranges.
     * For text line windows pass startLine/endLine/maxChars; the result contains
     * line metadata instead of byte offsets. Do not mix line and byte ranges.
     * `format: 'json'` returns `document` from JSON.parse; `format: 'xml'`
     * returns an order-preserving XML representation. `format: 'auto'` selects
     * JSON/XML from the stored MIME type or file extension.
     *
     * @example
     * const doc = await storage.getDocument(storageEntryId, { format: 'auto' });
     * return doc.document ?? doc.content;
     */
  static getDocument(
      storageEntryId: string,
      options?: StorageDocumentReadOptions,
    ): Promise<StorageDocument>;

  static getDocument(
      namespace: string,
      storageEntryId: string,
      options?: StorageDocumentReadOptions,
    ): Promise<StorageDocument>;
}

declare class transport {
  /**
     * Streams a remote path into Storage, then finalizes it using storage.* namespace/ACL rules.
     * Uses `transport` Secret formats and optional host-key pinning.
     * execution.log carries details.source and details.error (code/retryable/resource/reference/statusCode);
     * runtimeError may expose matching metadata.
     *
     * Example:
     * const imported = await transport.sftpImport('/incoming/daily.csv', {
     *   name: 'daily.csv', parentStorageEntryId: folderId, computeStats: 'sync',
     * }, 'SFTP_PRODUCTION');
     */
  static sftpImport(
      path: string,
      storage: SFTPImportStorage,
      secretNameOrId: string,
    ): Promise<{ session: StorageUploadSession; entry: StorageEntryView }>;

  /**
     * Streams Storage to a remote path using storage.* namespace/ACL rules.
     * Automatic execution.log includes details.source, details.error and telemetry.transfer.
     *
     * Example:
     * await transport.sftpExport('/outgoing/daily.csv', { storageEntryId }, 'SFTP_PRODUCTION');
     */
  static sftpExport(
      path: string,
      storage: SFTPExportStorage,
      secretNameOrId: string,
    ): Promise<void>;

  /**
     * Runs allowed file commands in one leased SFTP session, without a remote shell.
     * With `readOnly: true`, permits only pwd, ls, stat, lstat, cat, readlink, readat, and glob.
     * The full batch is validated before dispatch; any mutating command requires `readOnly: false`.
     * Automatic execution.log identifies the call in details.source.
     * Inspect command errors even when batch HTTP succeeds.
     */
  static sftpCommands(
      commands: any[],
      secretNameOrId: string,
    ): Promise<any>;
}

declare class agent {
  /**
     * Lists agents visible to the current execution context.
     *
     * Example:
     * const agents = await agent.list();
     */
  static list(): Promise<Agent[]>;

  /**
     * Returns one agent by id.
     *
     * Example:
     * const one = await agent.get(agentId);
     */
  static get(agentId: string): Promise<Agent>;

  /**
     * Creates a new agent. The server creates agentId, status, managed workspace,
     * timestamps, and version; supply an existing service-account user id only.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * const created = await agent.create({
     *   name: 'Ops copilot',
     *   serviceAccountUserId: userId,
     *   config: {
     *     systemInstructions: 'Translate each requested message to English.',
     *     contextMode: 'minimal',
     *     responseFormat: { type: 'json', strict: true, schema: {
     *       type: 'object', properties: { translation: { type: 'string' } },
     *       required: ['translation'], additionalProperties: false,
     *     } },
     *   },
     * });
     */
  static create(data: AgentCreateInput): Promise<Agent>;

  /**
     * Updates mutable agent fields such as config, policy, or profile.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * const updated = await agent.update(agentId, {
     *   desc: 'Handles operational runbooks.',
     * });
     */
  static update(agentId: string, data: AgentUpdateInput): Promise<Agent>;

  /**
     * Lists queued and historical inbox items for an agent.
     *
     * Example:
     * const inbox = await agent.listInbox(agentId);
     */
  static listInbox(agentId: string): Promise<AgentInboxItem[]>;

  /**
     * Returns one inbox item for an agent.
     *
     * Example:
     * const item = await agent.getInboxItem(agentId, agentInboxItemId);
     */
  static getInboxItem(
      agentId: string,
      agentInboxItemId: string,
    ): Promise<AgentInboxItem>;

  /**
     * Enqueues a new inbox item for an agent.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * const item = await agent.pushInbox(agentId, {
     *   instruction: 'Review failed deploy logs.',
     * });
     */
  static pushInbox(
      agentId: string,
      data: AgentInboxItemCreateInput,
    ): Promise<AgentInboxItem>;

  /**
     * Updates an existing inbox item.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * const item = await agent.updateInboxItem(agentId, agentInboxItemId, {
     *   instruction: 'Review the updated deployment evidence.',
     * });
     */
  static updateInboxItem(
      agentId: string,
      agentInboxItemId: string,
      data: AgentInboxItemUpdateInput,
    ): Promise<AgentInboxItem>;

  /**
     * Removes an inbox item.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * await agent.removeInboxItem(agentId, agentInboxItemId);
     */
  static removeInboxItem(
      agentId: string,
      agentInboxItemId: string,
    ): Promise<AgentInboxItem>;

  /**
     * Lists agent plugins configured for an agent.
     *
     * Example:
     * const tools = await agent.listPlugins(agentId);
     */
  static listPlugins(agentId: string): Promise<AgentPlugin[]>;

  /**
     * Returns one agent plugin definition for an agent.
     *
     * Example:
     * const tool = await agent.getPlugin(agentId, toolId);
     */
  static getPlugin(
      agentId: string,
      toolId: string,
    ): Promise<AgentPlugin>;

  /**
     * Lists runs for an agent.
     *
     * Example:
     * const runs = await agent.listRuns(agentId);
     */
  static listRuns(agentId: string): Promise<AgentRun[]>;

  /**
     * Returns one agent run. Read the complete validated terminal answer from result.output;
     * result.summary is a bounded human-readable summary and must not be parsed as the JSON answer.
     *
     * Example:
     * const run = await agent.getRun(agentRunId);
     * const json = run.status === 'FINISHED' && run.result?.output?.type === 'json'
     *   ? run.result.output.json : undefined;
     */
  static getRun(agentRunId: string): Promise<AgentRun>;

  /**
     * Lists persisted events for a run.
     *
     * Example:
     * const events = await agent.listRunEvents(agentRunId);
     */
  static listRunEvents(agentRunId: string): Promise<AgentRunEvent[]>;

  /**
     * Lists assistant threads associated with a run.
     *
     * Example:
     * const threads = await agent.listRunThreads(agentRunId);
     */
  static listRunThreads(agentRunId: string): Promise<AgentRunThread[]>;

  /**
     * Starts a new agent run.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * const run = await agent.startRun(agentId, {
     *   instruction: "Summarize today's alerts.",
     * });
     */
  static startRun(agentId: string, data: AgentRunInput): Promise<AgentRun>;

  /**
     * Resumes a paused run.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * const run = await agent.resumeRun(agentRunId);
     */
  static resumeRun(agentRunId: string): Promise<AgentRun>;

  /**
     * Retries a failed or completed run from its retry policy.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * const run = await agent.retryRun(agentRunId);
     */
  static retryRun(agentRunId: string): Promise<AgentRun>;

  /**
     * Forces one autonomous tick for a run.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * const run = await agent.tickRun(agentRunId);
     */
  static tickRun(agentRunId: string): Promise<AgentRun>;

  /**
     * Cancels a run, optionally recording a reason.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * const run = await agent.cancelRun(agentRunId, { reason: 'Operator stop' });
     */
  static cancelRun(
      agentRunId: string,
      data?: AgentRunCancelInput,
    ): Promise<AgentRun>;

  /**
     * Reconciles stalled runs with the loop scheduler.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * await agent.reconcileRuns();
     */
  static reconcileRuns(): Promise<any>;

  /**
     * Lists owned conversations. Set includeResponses:true to include retained technical responses.
     * includeDeleted:true independently includes deleted owned threads; neither option grants additional access.
     *
     * Example:
     * const threads = await agent.listThreads({ take: 20 });
     */
  static listThreads(
      query?: AssistantThreadQuery,
    ): Promise<CollectionResult<AssistantThread>>;

  /**
     * Returns one assistant thread.
     *
     * Example:
     * const thread = await agent.getThread(assistantThreadId);
     */
  static getThread(
      assistantThreadId: string,
      options?: { hideDeleted?: boolean },
    ): Promise<AssistantThread>;

  /**
     * Returns the hidden runtime planning state for a thread.
     *
     * Example:
     * const state = await agent.getThreadState(assistantThreadId);
     */
  static getThreadState(
      assistantThreadId: string,
    ): Promise<AssistantThreadState>;

  /**
     * Returns the current share state for a thread owned by the current user.
     *
     * Example:
     * const share = await agent.getThreadShare(assistantThreadId);
     */
  static getThreadShare(
      assistantThreadId: string,
    ): Promise<AssistantThreadShare | null>;

  /**
     * Creates or re-enables a stable share link for a thread owned by the current user.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * const share = await agent.enableThreadShare(assistantThreadId);
     */
  static enableThreadShare(
      assistantThreadId: string,
    ): Promise<AssistantThreadShare>;

  /**
     * Disables the stable share link for a thread owned by the current user.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * await agent.disableThreadShare(assistantThreadId);
     */
  static disableThreadShare(
      assistantThreadId: string,
    ): Promise<AssistantThreadShare>;

  /**
     * Returns a read-only shared thread by share ID.
     *
     * Example:
     * const shared = await agent.getSharedThread(shareId);
     */
  static getSharedThread(
      shareId: string,
    ): Promise<AssistantSharedThreadResponse>;

  /**
     * Lists visible messages for a shared thread.
     *
     * Example:
     * const messages = await agent.listSharedThreadMessages(shareId, { take: 50 });
     */
  static listSharedThreadMessages(
      shareId: string,
      query?: Record<string, any>,
    ): Promise<CollectionResult<AssistantMessage>>;

  /**
     * Returns sanitized execution details for a visible shared-thread message.
     *
     * Example:
     * const details = await agent.getSharedThreadMessageExecutionDetails(shareId, assistantMessageId);
     */
  static getSharedThreadMessageExecutionDetails(
      shareId: string,
      assistantMessageId: string,
    ): Promise<Record<string, any>>;

  /**
     * Returns one sanitized artifact for a visible shared-thread message.
     *
     * Example:
     * const artifact = await agent.getSharedThreadMessageArtifact(shareId, assistantMessageId, artifactId);
     */
  static getSharedThreadMessageArtifact(
      shareId: string,
      assistantMessageId: string,
      artifactId: string,
    ): Promise<Record<string, any>>;

  /**
     * Forks a shared thread from a selected visible message.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * const fork = await agent.forkSharedThreadMessage(shareId, assistantMessageId);
     */
  static forkSharedThreadMessage(
      shareId: string,
      assistantMessageId: string,
      data?: AssistantForkMessageInput,
    ): Promise<AssistantThreadResponse>;

  /**
     * Creates a new assistant thread and first message.
     * Instructions, contextMode and responseFormat are immutable thread settings; follow-ups and Resume reuse them.
     * Minimal retains instance-global/account standing instructions and security while omitting automatic context.
     * Minimal admits only explicit toolNames or selected plugin routes. JSON schemas are strict and locally validated.
     * message is the user input; assistantMessage.message is the final text, and output.json is validated JSON when requested.
     *
     * Requires `readOnly: false`.
     *
     * Example:
     * const response = await agent.createThread({
     *   content: 'Siemka jestem testerem.',
     *   instructions: 'Translate Polish to English. Return only the translation.',
     *   contextMode: 'minimal',
     *   responseFormat: { type: 'text' },
     *   toolNames: [],
     * });
     * return response.assistantMessage?.message;
     */
  static createThread(
      data: AssistantMessageInput,
    ): Promise<AssistantThreadResponse>;

  /** @localOnly */
  static createThread(
      data: AssistantMessageInput,
      stream: AssistantStreamOptions,
    ): Promise<ExecutionStream<AssistantThreadResponse>>;

  /**
     * Lightweight response; waits for a final answer or action-required pause.
     * Defaults: minimal context, no tools/plugins. Explicit plugin selections require their callable router tools in toolNames.
     * Reuses createThread model/identity selection and saved instructions/strict responseFormat.
     * Backing kind=response is excluded from default list/search; persistThread=true makes an ordinary visible conversation.
     * Both modes retain evidence. output.text/json contain the answer; message is the original input.
     * Without stream options returns its original Promise. Unavailable with readOnly:true.
     *
     * Example:
     * const response = await agent.createResponse({ content: 'Cześć, Aniu!', instructions: 'Translate Polish to English.' });
     * return response.output?.text;
     *
     * Example:
     * const response = await agent.createResponse({ content: 'Cześć, Aniu!', instructions: 'Translate Polish to English.',
     *   responseFormat: { type: 'json', strict: true, schema: { type: 'object', properties: { translation: { type: 'string' } }, required: ['translation'], additionalProperties: false } } });
     * return response.output?.json;
     */
  static createResponse(data: AssistantResponseInput): Promise<AssistantThreadResponse>;

  /** @localOnly */
  static createResponse(
      data: AssistantResponseInput,
      stream: AssistantStreamOptions,
    ): Promise<ExecutionStream<AssistantThreadResponse>>;

  /**
     * Soft-deletes a thread.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * await agent.deleteThread(assistantThreadId);
     */
  static deleteThread(assistantThreadId: string): Promise<void>;

  /**
     * Restores a deleted thread.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * await agent.restoreThread(assistantThreadId);
     */
  static restoreThread(assistantThreadId: string): Promise<void>;

  /**
     * Lists visible messages for a thread.
     *
     * Example:
     * const messages = await agent.listThreadMessages(assistantThreadId, { take: 50 });
     */
  static listThreadMessages(
      assistantThreadId: string,
      query?: Record<string, any>,
    ): Promise<CollectionResult<AssistantMessage>>;

  /**
     * Sends a new message into an existing thread.
     *
     * Requires `readOnly: false`.
     *
     * Example:
     * const response = await agent.sendMessage(assistantThreadId, {
     *   content: 'Continue with the rollout checklist.',
     * });
     */
  static sendMessage(
      assistantThreadId: string,
      data: AssistantMessageInput,
    ): Promise<AssistantThreadResponse>;

  /** @localOnly */
  static sendMessage(
      assistantThreadId: string,
      data: AssistantMessageInput,
      stream: AssistantStreamOptions,
    ): Promise<ExecutionStream<AssistantThreadResponse>>;

  /**
     * Retries one assistant message.
     *
     * Requires `readOnly: false`.
     *
     * Example:
     * const response = await agent.retryMessage(assistantThreadId, assistantMessageId);
     */
  static retryMessage(
      assistantThreadId: string,
      assistantMessageId: string,
    ): Promise<AssistantThreadResponse>;

  /** @localOnly */
  static retryMessage(
      assistantThreadId: string,
      assistantMessageId: string,
      stream: AssistantStreamOptions,
    ): Promise<ExecutionStream<AssistantThreadResponse>>;

  /**
     * Cancels in-flight work on a thread.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * await agent.cancelThread(assistantThreadId, thread.version);
     */
  static cancelThread(assistantThreadId: string, expectedVersion: number): Promise<void>;

  /**
     * Forks a thread from a selected message.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * const fork = await agent.forkMessage(assistantThreadId, assistantMessageId);
     */
  static forkMessage(
      assistantThreadId: string,
      assistantMessageId: string,
      data?: AssistantForkMessageInput,
    ): Promise<AssistantThreadResponse>;

  /**
     * Renames a thread.
     *
     * Notes:
     * - Unavailable with `readOnly: true` (throws an error).
     *
     * Example:
     * const thread = await agent.renameThread(assistantThreadId, {
     *   title: 'Postmortem draft',
     * });
     */
  static renameThread(
      assistantThreadId: string,
      data: AssistantThreadTitleInput,
    ): Promise<AssistantThread>;

  /**
     * Resolves an action-required checkpoint with an explicit payload.
     *
     * Requires `readOnly: false`.
     *
     * Example:
     * const response = await agent.resolveAction(assistantThreadId, actionId, {
     *   decision: 'approve',
     * });
     */
  static resolveAction(
      assistantThreadId: string,
      assistantActionRequiredId: string,
      data: AssistantActionResolutionInput,
    ): Promise<AssistantThreadResponse>;

  /** @localOnly */
  static resolveAction(
      assistantThreadId: string,
      assistantActionRequiredId: string,
      data: AssistantActionResolutionInput,
      stream: AssistantStreamOptions,
    ): Promise<ExecutionStream<AssistantThreadResponse>>;

  /**
     * Approves an action-required checkpoint.
     *
     * Requires `readOnly: false`.
     *
     * Example:
     * const response = await agent.approveAction(assistantThreadId, actionId);
     */
  static approveAction(
      assistantThreadId: string,
      assistantActionRequiredId: string,
      options?: Omit<AssistantActionResolutionInput, 'decision'>,
    ): Promise<AssistantThreadResponse>;

  /** @localOnly */
  static approveAction(
      assistantThreadId: string,
      assistantActionRequiredId: string,
      options: Omit<AssistantActionResolutionInput, 'decision'> | undefined,
      stream: AssistantStreamOptions,
    ): Promise<ExecutionStream<AssistantThreadResponse>>;

  /**
     * Rejects an action-required checkpoint.
     *
     * Requires `readOnly: false`.
     *
     * Example:
     * const response = await agent.rejectAction(assistantThreadId, actionId, {
     *   responseText: 'Need a narrower scope.',
     * });
     */
  static rejectAction(
      assistantThreadId: string,
      assistantActionRequiredId: string,
      options?: Omit<AssistantActionResolutionInput, 'decision'>,
    ): Promise<AssistantThreadResponse>;

  /** @localOnly */
  static rejectAction(
      assistantThreadId: string,
      assistantActionRequiredId: string,
      options: Omit<AssistantActionResolutionInput, 'decision'> | undefined,
      stream: AssistantStreamOptions,
    ): Promise<ExecutionStream<AssistantThreadResponse>>;

  /**
     * Submits operator input for an action-required checkpoint.
     *
     * Requires `readOnly: false`.
     *
     * Example:
     * const response = await agent.submitAction(assistantThreadId, actionId, {
     *   responsePayload: { selectedPlanId: 'plan-1' },
     * });
     */
  static submitAction(
      assistantThreadId: string,
      assistantActionRequiredId: string,
      options?: Omit<AssistantActionResolutionInput, 'decision'>,
    ): Promise<AssistantThreadResponse>;

  /** @localOnly */
  static submitAction(
      assistantThreadId: string,
      assistantActionRequiredId: string,
      options: Omit<AssistantActionResolutionInput, 'decision'> | undefined,
      stream: AssistantStreamOptions,
    ): Promise<ExecutionStream<AssistantThreadResponse>>;

  /** Read-only message replay/tail in managed V8. Positive after requires its stream.policy generation.
     * stream.replay.miss means refetch canonical state; never repeat a command to reconnect.
     * Result is observation metadata, not AssistantThreadResponse. @localOnly
     */
  static watchMessage(assistantThreadId: string, assistantMessageId: string,
      options: AssistantWatchOptions): Promise<ExecutionStream<AssistantMessageStreamCompletion>>;

  /**
     * Compatibility maintenance only; normal compaction is harness-owned.
     *
     * Requires `readOnly: false`.
     *
     * Example:
     * const thread = await agent.compactThread(assistantThreadId, {
     *   force: true,
     * });
     */
  static compactThread(
      assistantThreadId: string,
      options?: AssistantThreadCompactionRequest,
    ): Promise<AssistantThread>;
}

declare class sse {
  /** Register one callback for continue-and-notify disconnect policy. Invoked at most once in the same isolate.
     * Shares the original execution deadline; no extra time is granted. continue skips it and cancel disposes the isolate.
     * Registration after disconnect still notifies once while execution remains alive. Callback failures appear in diagnostics.
     * CPU-bound code, a hard timeout or process failure can prevent notification; this is not a durable cleanup guarantee.
     * Example:
     * sse.onDisconnect(async () => { await api.setInstanceCache('connection-state', { disconnected: true }, 300); });
     */
  static onDisconnect(callback: () => void | Promise<void>): void;

  /** Send text as SSE data. Await for backpressure, not acknowledgement by the receiver.
     * Example:
     * await sse.send('Hello', { event: 'delta', id: '1', retry: 3000 });
     */
  static send(data: string, options?: SseOptions): Promise<void>;

  /** Serialize JSON and send it as SSE data. Configured automatic terminal event names are reserved; null disables a terminal frame.
     * Example:
     * await sse.json({ current: 1, total: 10 }, { event: 'progress', id: '1' });
     */
  static json(data: JsonValue, options?: SseOptions): Promise<void>;

  /** Send a multiline-safe comment. The host also emits automatic heartbeats.
     * Example:
     * await sse.comment('Working');
     */
  static comment(text: string): Promise<void>;

  /** Remaining execution budget in milliseconds, never negative.
     * Example:
     * const remainingMs = sse.remainingTime();
     */
  static remainingTime(): number;
}

declare class util {
  /**
     * Resolves a WHATWG URL and returns its fields as plain data, or null for invalid input.
     * Input and base may contain up to 65,536 UTF-16 code units in total.
     * @localOnly
     */
  static parseUrl(input: string, base?: string): RevoParsedUrl | null;

  /**
     * Parses URL-encoded form data while preserving order and duplicate names.
     * Input may contain up to 65,536 UTF-16 code units.
     * @localOnly
     */
  static parseForm(input: string): [name: string, value: string][];

  /**
     * Encodes up to 1,024 ordered string pairs as application/x-www-form-urlencoded.
     * Names and values may contain up to 65,536 UTF-16 code units in total.
     * @localOnly
     */
  static encodeForm(pairs: readonly (readonly [name: string, value: string])[]): string;

  /**
     * Waits asynchronously, capped at 60 seconds per call.
     *
     * Example:
     * await util.sleep(250);
     */
  static sleep(ms: number): Promise<void>;

  /**
     * AES decrypt helper.
     *
     * Ciphertext: at most 5592464 base64 characters; passphrase: at most 4096 UTF-16 code units.
     *
     * Example:
     * const plain = await util.aesDecrypt(encrypted, passphrase);
     */
  static aesDecrypt(encrypted: string, passphrase: string): Promise<string>;

  /**
     * AES encrypt helper.
     *
     * Payload: at most 1048576 UTF-16 code units; passphrase: at most 4096.
     *
     * Example:
     * const encrypted = await util.aesEncrypt('secret', passphrase);
     */
  static aesEncrypt(payload: string, passphrase: string): Promise<string>;

  /**
     * Compares a value against a password hash.
     *
     * Password: at most 4096 UTF-16 code units; unsupported scrypt work factors return false.
     *
     * Example:
     * const valid = await util.compareHash(password, hash);
     */
  static compareHash(
      password: string | undefined,
      hash: string | undefined,
    ): Promise<boolean>;

  /**
     * Checks whether a value is base64.
     *
     * Example:
     * const ok = util.isBase64(value);
     */
  static isBase64(input: any): boolean;

  /**
     * Decodes a base64 string.
     *
     * Example:
     * const text = util.decodeBase64(base64String);
     */
  static decodeBase64(base64String: string): string;

  /**
     * Encodes a string to base64.
     *
     * Example:
     * const encoded = util.encodeBase64('hello');
     */
  static encodeBase64(plainString: string): string;

  /**
     * Generates a password hash.
     *
     * Password: at most 4096 UTF-16 code units.
     *
     * Example:
     * const hash = await util.generateHash(password, 10);
     */
  static generateHash(
      password: string | undefined,
      rounds?: number,
    ): Promise<string>;

  /**
     * Validates UUID shape.
     */
  static isUUID(input: any): boolean;

  /**
     * Generates a random UUIDv7.
     */
  static randomUUID(): string;

  /**
     * No arguments: random UUIDv7. Value plus namespace: deterministic UUIDv5.
     * Only caller-owned data IDs; never server-created resource IDs.
     *
     * Example:
     * const id = util.getUUID('customer-1', 'customers');
     */
  static getUUID(...args: [] | [value: string, namespace: string]): string;

  /**
     * Creates a stable hash from an object.
     */
  static hashObject(object: any): string;

  /**
     * Synchronous SHA-1 hash. Payload: at most 5242880 UTF-8 bytes (5 MiB).
     *
     * Invalid types/options throw TypeError; size/range throws RangeError.
     */
  static sha1(payload: string): string;

  /**
     * Synchronous SHA-256 hash of exact bytes or UTF-8 text. Payload: at most 5242880 bytes (5 MiB).
     *
     * Invalid types/options throw TypeError; size/range throws RangeError.
     */
  static sha256(payload: Uint8Array | string): string;

  /**
     * Synchronous MD5 hash. Payload: at most 5242880 UTF-8 bytes (5 MiB).
     *
     * Invalid types/options throw TypeError; size/range throws RangeError.
     */
  static md5(payload: string): string;

  /**
     * Synchronous timing-safe comparison. Each input: at most 65536 bytes (UTF-8 for strings).
     *
     * Invalid types/options throw TypeError; size/range throws RangeError.
     */
  static timingSafeEqual(a: Uint8Array | string, b: Uint8Array | string): boolean;

  /**
     * Synchronous HMAC signature. Payload: at most 5242880 bytes; secret: at most 65536 bytes. Strings use UTF-8.
     *
     * Invalid types/options throw TypeError; size/range throws RangeError.
     *
     * Example:
     * const signature = util.hmac('payload', secret, 'sha256', 'hex');
     */
  static hmac(
      payload: Uint8Array | string,
      secret: Uint8Array | string,
      algorithm?: 'sha1' | 'sha256' | 'sha512',
      encoding?: 'hex' | 'base64',
    ): string;

  /**
     * Synchronous HMAC verification. Payload: at most 5242880 bytes; secret and signature: at most 65536 bytes each. Strings use UTF-8.
     *
     * Invalid types/options throw TypeError; size/range throws RangeError.
     *
     * Example:
     * const ok = util.verifyHmacSignature('payload', signature, secret);
     */
  static verifyHmacSignature(
      payload: Uint8Array | string,
      signature: string,
      secret: Uint8Array | string,
      algorithm?: 'sha1' | 'sha256' | 'sha512',
      encoding?: 'hex' | 'base64',
    ): boolean;

  /**
     * Encodes base64url.
     */
  static base64UrlEncode(input: Uint8Array | string): string;

  /**
     * Decodes base64url.
     */
  static base64UrlDecode(input: string): Uint8Array;

  /**
     * Synchronously generates random bytes as a string. Size: integer 0..65536 bytes before encoding.
     *
     * Invalid types/options throw TypeError; size/range throws RangeError.
     */
  static randomBytes(size?: number, encoding?: 'hex' | 'base64'): string;

  /**
     * Synchronously generates a random integer in the inclusive min..max range.
     * Bounds and max + 1 must be safe integers; range size must be smaller than 2^48.
     *
     * Invalid types/options throw TypeError; size/range throws RangeError.
     */
  static randomInt(min?: number, max?: number): number;

  /**
     * Generates a random string.
     *
     * Length: integer 0..65536. Alphabet: 1..65536 UTF-16 code units.
     */
  static randomString(length?: number, alphabet?: string): string;

  /**
     * Generates a numeric one-time code.
     *
     * Length: integer 0..65536.
     */
  static otp(length?: number): string;

  /**
     * Validates a payload with the platform schema validator used by Endpoints.
     *
     * Notes:
     * - Prefer enum/const, types, lengths, numeric bounds and supported date/time formats over regex when equivalent.
     * - Use regex only for a required text pattern; even simple patterns can materially increase Endpoint guard preparation time.
     * - Use profile: 'strict' for new schemas; omitted profiles retain legacy behavior.
     * - required controls presence, nullable controls null, and empty controls empty strings and arrays.
     * - Use additionalProperties: 'allow', 'strip' or 'reject' for unknown fields.
     * - Legacy whitelist: true retains unknown fields. With whitelist: false, whitelistErrors: false removes them; true reports errors.
     * - The result contains valid, errors, issues and value. Structured issues expose code, path, message and optional params.
     * - After success, use value so configured field removal is respected.
     * - Input, schema and execution limits apply; cyclic data is rejected. Capacity or execution failures can reject the Promise.
     *
     * Example:
     * const result = await util.validate(
     *   api.input()?.body,
     *   {
     *     profile: 'strict',
     *     additionalProperties: 'reject',
     *     schema: {
     *       type: 'object',
     *       required: true,
     *       objectSchema: [
     *         { property: 'status', schema: { type: 'string', required: true, enum: ['pending', 'ready'] } },
     *       ],
     *     },
     *   },
     * );
     * if (!result.valid) throw new Error('Invalid request');
     * const validatedInput = result.value;
     */
  static validate(
      payload: any,
      schema: ValidatorSchemaInput,
    ): Promise<ValidationResult<any>>;

  /**
     * Decodes a JWT without verifying it.
     *
     * Example:
     * const payload = util.jwtDecode(token);
     */
  static jwtDecode(
      token: string,
      options?: { complete?: boolean; json?: boolean },
    ): any;

  /**
     * Signs a JWT.
     *
     * Example:
     * const token = util.jwtSign(
     *   { sub: 'c-1' },
     *   secret,
     *   { expiresIn: '1h' },
     * );
     */
  static jwtSign(
      payload: string | object,
      secret: string | { key: string; passphrase: string },
      options?: {
        algorithm?:
          | 'HS256'
          | 'HS384'
          | 'HS512'
          | 'RS256'
          | 'RS384'
          | 'RS512'
          | 'ES256'
          | 'ES384'
          | 'ES512'
          | 'PS256'
          | 'PS384'
          | 'PS512'
          | 'none';
        keyid?: string;
        expiresIn?: string | number;
        notBefore?: string | number;
        audience?: string | string[];
        subject?: string;
        issuer?: string;
        jwtid?: string;
        mutatePayload?: boolean;
        noTimestamp?: boolean;
        header?: JWTHeader;
        encoding?: string;
        allowInsecureKeySizes?: boolean;
        allowInvalidAsymmetricKeyTypes?: boolean;
      },
    ): string;

  /**
     * Verifies a JWT.
     *
     * Example:
     * const payload = util.jwtVerify(token, secret);
     */
  static jwtVerify(
      token: string,
      secret: string | { key: string; passphrase: string },
      options?: {
        algorithms?: (
          | 'HS256'
          | 'HS384'
          | 'HS512'
          | 'RS256'
          | 'RS384'
          | 'RS512'
          | 'ES256'
          | 'ES384'
          | 'ES512'
          | 'PS256'
          | 'PS384'
          | 'PS512'
          | 'none'
        )[];
        audience?: string | RegExp | Array<string | RegExp>;
        clockTimestamp?: number;
        clockTolerance?: number;
        complete?: boolean;
        issuer?: string | string[];
        ignoreExpiration?: boolean;
        ignoreNotBefore?: boolean;
        jwtid?: string;
        nonce?: string;
        subject?: string;
        maxAge?: string | number;
        allowInvalidAsymmetricKeyTypes?: boolean;
      },
    ): any;

  /**
     * Decrypts with RSA-OAEP and SHA-256 asynchronously. PEM import (including passphrase processing) still executes synchronously.
     *
     * Example:
     * const plain = await util.rsaDecrypt(privateKey, encrypted, passphrase);
     */
  static rsaDecrypt(
      privateKey: string,
      payload: string,
      passphrase?: string,
    ): Promise<string>;

  /**
     * Encrypts with RSA-OAEP and SHA-256 asynchronously. PEM import and data encoding still execute synchronously.
     *
     * Example:
     * const encrypted = await util.rsaEncrypt(publicKey, 'hello');
     */
  static rsaEncrypt(publicKey: string, payload: string): Promise<string>;

  /**
     * Generates an RSA key pair.
     *
     * Asynchronous; modulusLength: multiple of 256 in 1024..4096; passphrase: at most 4096 code units.
     *
     * Example:
     * const pair = await util.rsaGeneratePair({ modulusLength: 2048 });
     */
  static rsaGeneratePair(config?: {
      modulusLength?: number;
      passphrase?: string;
    }): Promise<{ publicKey: string; privateKey: string }>;

  /**
     * Signs data with RSA-PSS and SHA-256 asynchronously. PEM import and input conversion can still occupy the event loop.
     *
     * Example:
     * const signature = await util.rsaSign(privateKey, 'hello', passphrase);
     */
  static rsaSign(
      privateKey: string,
      payload: string,
      passphrase?: string,
    ): Promise<string>;

  /**
     * Verifies an RSA-PSS SHA-256 signature asynchronously, preserving automatic salt-length detection.
     *
     * Example:
     * const ok = await util.rsaVerify(publicKey, 'hello', signature);
     */
  static rsaVerify(
      publicKey: string,
      payload: string,
      signature: string,
    ): Promise<boolean>;

  /**
     * Async P-256/SHA-256 verification. Key: PEM or Base64 DER SPKI; signature: Base64 DER.
     * Accepts up to 32 MiB of payload and an optional UTF-8 prefix of up to 4096 bytes, prepended without a separator.
     */
  static ecdsaVerify(publicKey: string, payload: Uint8Array | string, signature: string, prefix?: string): Promise<boolean>;

  /** Verifies Ed25519 over exact bytes. Use PEM, Base64 DER SPKI or a raw 32-byte key. Signature: Base64 or 64 raw bytes. */
  static ed25519Verify(publicKey: Uint8Array | string, payload: Uint8Array | string, signature: Uint8Array | string, prefix?: string): Promise<boolean>;

  /** Verifies RSA PKCS#1 v1.5. Key: PEM public key/certificate or Base64 DER SPKI. Signature: Base64 or raw bytes. Defaults to SHA-256. */
  static rsaPkcs1Verify(publicKey: string, payload: Uint8Array | string, signature: Uint8Array | string, algorithm?: 'sha1' | 'sha256'): Promise<boolean>;

  /** Asynchronous SHA-256 hex digest of up to 32 MiB. Optional UTF-8 prefix and suffix are limited to 4096 bytes each. */
  static sha256Async(payload: Uint8Array | string, prefix?: string, suffix?: string): Promise<string>;

  /** Asynchronous HMAC of up to 32 MiB. Defaults to SHA-256/hex. Optional UTF-8 prefix and suffix are limited to 4096 bytes each. */
  static hmacAsync(payload: Uint8Array | string, secret: Uint8Array | string, algorithm?: 'sha1' | 'sha256' | 'sha512', encoding?: 'hex' | 'base64' | 'base64url', prefix?: string, suffix?: string): Promise<string>;

  /** Unsigned CRC-32 (IEEE) checksum of up to 32 MiB of exact bytes or UTF-8 text. */
  static crc32(payload: Uint8Array | string): number;

  /** Asynchronous unsigned IEEE CRC-32 for up to 32 MiB of exact bytes or UTF-8 text. */
  static crc32Async(payload: Uint8Array | string): Promise<number>;

  /**
     * Parses up to 32 MiB of RFC 5322/MIME bytes, or a single named MIME field in a multipart/form-data request.
     * Verify the original request before calling this method. The result contains untrusted headers, text,
     * HTML and up to 32 decoded attachments with byte content. Combined text and HTML are limited to 4 MiB.
     * @localOnly Available in native low-code. Attachments are returned as Uint8Array views.
     */
  static parseMime(payload: Uint8Array, multipartContentType?: string, fieldName?: string): Promise<{
      headers: { key: string; value: string }[];
      subject?: string;
      messageId?: string;
      inReplyTo?: string;
      references?: string;
      text?: string;
      html?: string;
      attachments: { filename: string | null; mimeType: string; disposition: string | null; contentId?: string; size: number; content: Uint8Array }[];
    }>;
}
