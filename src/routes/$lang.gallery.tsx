import { createFileRoute, redirect } from "@tanstack/react-router";

// The gallery is a section of the home page, ready for ANGA's own photos.
export const Route = createFileRoute("/$lang/gallery")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/$lang", params: { lang: params.lang }, hash: "gallery", statusCode: 301 });
  },
});
