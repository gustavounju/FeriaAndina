export interface QueryResult<TRow> {
  rows: readonly TRow[];
  rowCount: number;
}

/**
 * Abstracción mínima de cliente SQL para desacoplar repositorios del driver concreto
 * y facilitar pruebas unitarias o de integración.
 */
export interface DbClient {
  query<TRow>(sql: string, params?: readonly unknown[]): Promise<QueryResult<TRow>>;
  withTransaction<TResult>(fn: (tx: DbClient) => Promise<TResult>): Promise<TResult>;
}
