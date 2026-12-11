import { empty, field, heading, panel, select, table } from "../ui";

export function releases() {
  return `${heading("REVISION MANAGEMENT", "Release revisions", "Review release details, match revisions, and trace code lineage.")}
    <div class="stack">${panel("Release profile", "Identify the release being reviewed.", `<div class="fields">${field("Release name", "Enter release name")}${field("Release date", "", "date")}${select("Release type", ["Select release type", "Current", "Historical"], "Select release type")}${field("Source", "Enter source")}</div>`)}
    <div class="two-col">${panel("Current & historical imports", "Bring release records into the workspace.", empty("Release imports are not connected in this preview."))}${panel("Revision matching", "Match codes across releases.", empty("Revision matching requires connected release data."))}</div>
    ${panel("Code lineage", "Trace the relationship between current and prior codes.", table(["Prior code", "Current code", "Revision type", "Effective date"], [], "No release records available."))}</div>`;
}
