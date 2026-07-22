import { createFileRoute } from "@tanstack/react-router";
import { Studio } from "sanity";
import config from "../../sanity/sanity.config";

export const Route = createFileRoute("/studio")({
  component: StudioPage,
});

function StudioPage() {
  return (
    <div style={{ height: "100vh", width: "100%" }}>
      <Studio config={config} />
    </div>
  );
}
