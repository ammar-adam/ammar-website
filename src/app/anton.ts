import { Anton } from "next/font/google";

/** Used only by /airport and /credits, so other pages do not preload it. */
export const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton" });
