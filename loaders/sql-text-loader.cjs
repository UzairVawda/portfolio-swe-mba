// Turns a .sql file into `export default "<file contents>"`, so the
// affordable-housing-db seed can stay a real .sql file and still be
// bundled. Wired up for *.sql in next.config.ts (turbopack.rules).
module.exports = function sqlTextLoader(source) {
  return `export default ${JSON.stringify(source)};`;
};
