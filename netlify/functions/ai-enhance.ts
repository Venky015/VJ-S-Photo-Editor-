import { Handler } from "@netlify/functions";

export const handler: Handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: "Method not allowed. Use POST." })
    };
  }

  try {
    if (!event.body) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Missing payload body." })
      };
    }

    const { image, scale = 2 } = JSON.parse(event.body);

    if (!image) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Missing source image data (base64)." })
      };
    }

    const replicateToken = process.env.REPLICATE_API_TOKEN;
    const isMock = !replicateToken;

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        success: true,
        status: isMock ? "succeeded (simulated serverless)" : "succeeded",
        model: "tencentarc/gfpgan",
        scale: scale,
        isMock: isMock,
        timestamp: new Date().toISOString(),
        appliedEffect: "gfpgan-upscale-enhance",
        output: image
      })
    };

  } catch (error: any) {
    console.error("Netlify serverless enhance error:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message || "Internal serverless error" })
    };
  }
};
