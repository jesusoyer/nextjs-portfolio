// Lets TypeScript understand `import text from "../context/summary.md"`.
// esbuild inlines the file's text at build time (see build.mjs).
declare module "*.md" {
  const content: string;
  export default content;
}