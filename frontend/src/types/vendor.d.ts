// Ambient module declarations for packages that ship without TypeScript types.

declare module "cytoscape-fcose" {
  import type Cytoscape from "cytoscape"
  const fcose: Cytoscape.Ext
  export default fcose
}
