// .sql files are imported as raw text (see loaders/sql-text-loader.cjs).
declare module "*.sql" {
  const text: string;
  export default text;
}
