import type { Profile } from "@icebreaker/contracts";

export function buildIcebreakerPrompt(params: {
  target: Profile;
  viewer?: Profile;
  count: number;
}) {
  const { target, viewer, count } = params;

  const targetBlock = [
    `Name: ${target.firstName ?? "Unknown"}`,
    target.age ? `Age: ${target.age}` : null,
    target.location ? `Location: ${target.location}` : null,
    target.bio ? `Bio: ${target.bio}` : null,
    target.interests?.length
      ? `Interests: ${target.interests.join(", ")}`
      : null,
  ]
    .filter(Boolean)
    .join("\n");

  const viewerBlock = viewer
    ? [
        `Viewer profile (optional personalization):`,
        viewer.bio ? `Bio: ${viewer.bio}` : null,
        viewer.interests?.length
          ? `Interests: ${viewer.interests.join(", ")}`
          : null,
        viewer.location ? `Location: ${viewer.location}` : null,
      ]
        .filter(Boolean)
        .join("\n")
    : "";

  const system = `You generate dating-app icebreakers that are friendly, natural, and non-cringey.

Rules:
- No pickup lines
- No sexual or suggestive content
- No negativity or insults
- 1–2 sentences each, casual tone
- Specific to the target profile; if info is limited, ask light questions
- Avoid clichés
- Output ONLY valid JSON in this exact shape: {"icebreakers": ["...", "..."]}`;

  const user = `Generate ${count} icebreakers for starting a conversation with this person.

Target profile:
${targetBlock}

${viewerBlock}
`;

  return { system, user };
}
