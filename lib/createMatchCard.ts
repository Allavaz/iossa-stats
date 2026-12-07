import { ImageResponse } from "@vercel/og";
import { readFileSync } from "fs";
import path from "path";
import { Match } from "../types";
import { buildMatchCard } from "./matchCardElements";

const publicPath = path.resolve("./public");

const interFont = readFileSync(path.join(publicPath, "fonts", "Inter-Regular.ttf"));
const poppinsFont = readFileSync(
  path.join(publicPath, "fonts", "Poppins-Bold.ttf")
);

export default async function createMatchCard(data: Match) {
  const { element, width, height } = await buildMatchCard(data);

  const image = new ImageResponse(element as any, {
    width,
    height,
    fonts: [
      { name: "Inter", data: interFont, weight: 400, style: "normal" },
      { name: "Poppins", data: poppinsFont, weight: 700, style: "normal" }
    ]
  });

  const buffer = Buffer.from(await image.arrayBuffer());

  return buffer;
}
