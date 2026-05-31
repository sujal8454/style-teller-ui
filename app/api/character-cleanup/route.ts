import Replicate from "replicate";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const gender = body?.gender || "male";

    if (!process.env.REPLICATE_API_TOKEN) {
      return Response.json(
        { error: "Replicate API token missing" },
        { status: 500 }
      );
    }

    const replicate = new Replicate({
      auth: process.env.REPLICATE_API_TOKEN,
    });

    const clothing =
      gender === "female"
        ? "black top and black pants"
        : "black t-shirt and black pants";

    const prompt = `
Professional studio fashion photograph.
Full body person wearing ${clothing}.
Plain white studio background.
Soft lighting.
Ultra realistic photography.
`;

    const output: any = await replicate.run("qwen/qwen-image", {
      input: {
        prompt,
        guidance: 4,
        num_inference_steps: 50,
      },
    });

    console.log("Replicate output:", output);

    let imageUrl: string | null = null;

    // Case 1: string URL
    if (typeof output === "string") {
      imageUrl = output;
    }

    // Case 2: array
    if (Array.isArray(output)) {
      if (typeof output[0] === "string") {
        imageUrl = output[0];
      }
      if (output[0]?.url) {
        imageUrl = output[0].url;
      }
    }

    // Case 3: stream
    if (output?.getReader) {
      const reader = output.getReader();
      const chunks: Uint8Array[] = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
      }

      const buffer = Buffer.concat(chunks);
      const base64 = buffer.toString("base64");

      return Response.json({
        image: `data:image/png;base64,${base64}`,
      });
    }

    if (!imageUrl) {
      return Response.json(
        { error: "AI did not return image." },
        { status: 500 }
      );
    }

    return Response.json({
      image: imageUrl,
    });

  } catch (error) {
    console.error("Replicate error:", error);

    return Response.json(
      { error: "AI generation failed" },
      { status: 500 }
    );
  }
}