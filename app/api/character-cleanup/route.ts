export async function POST(req: Request) {
  try {
    const { imageBase64, gender } = await req.json()

    if (!imageBase64) {
      return Response.json({ error: "No image provided" }, { status: 400 })
    }

    if (!process.env.HUGGINGFACE_API_KEY) {
      return Response.json(
        { error: "HuggingFace API key missing" },
        { status: 500 }
      )
    }

    const clothing =
      gender === "female"
        ? "black top and black lower"
        : "black t-shirt and black lower"

    const prompt = `
Ultra realistic full body studio photograph of a person standing straight,
wearing ${clothing},
plain white studio background,
soft professional studio lighting,
high detail,
fashion photography,
head to toe visible.
`

    const response = await fetch(
      "https://router.huggingface.co/hf-inference/models/stabilityai/stable-diffusion-xl-base-1.0",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inputs: prompt,
        }),
      }
    )

    if (!response.ok) {
      const errorText = await response.text()
      console.error("HuggingFace error:", errorText)
      return Response.json(
        { error: "HF_GENERATION_FAILED" },
        { status: 500 }
      )
    }

    const imageBuffer = await response.arrayBuffer()
    const base64Image = Buffer.from(imageBuffer).toString("base64")

    return Response.json({ image: base64Image })
  } catch (error) {
    console.error("HuggingFace error:", error)
    return Response.json({ error: "AI failed" }, { status: 500 })
  }
}