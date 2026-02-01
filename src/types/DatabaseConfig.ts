export interface DatabaseConfig {
  localDbName: string;
  remoteDbUrl: string;
  syncOptions?: {
    live?: boolean;
    retry?: boolean;
    back_off_function?: (delay: number) => number;
  };
}
