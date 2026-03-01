export function characterCleanupPrompt(gender: string) {
  const outfit =
    gender === "female"
      ? "plain black top and plain black lower"
      : "plain black t-shirt and plain black lower"

  return `
Use the uploaded image as STRICT reference.

DO NOT change:
- face structure
- facial features
- hair style, length, or color
- skin tone
- body shape
- gender
- age appearance

Keep the same pose and proportions.

Remove original clothes completely.

Dress the person in ${outfit}.
No logos.
No patterns.
No accessories.

Remove background completely.
Replace with pure white background.
No shadows.

Ultra realistic.
Natural lighting.
Full body visible.
`
}
