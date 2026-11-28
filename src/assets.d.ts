/**
 * Bun's bundler turns an image import into the URL of the emitted asset, so
 * the round data carries a real path in both the dev server and `dist/`.
 */
declare module "*.jpg" {
  const url: string;
  export default url;
}
