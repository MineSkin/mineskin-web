import type { GenerateResponse } from "~/types/GenerateResponse";
import type { SkinInfo2 } from "@mineskin/types";

export interface SkinDetails extends SkinInfo2 {
    /** set for some skins without a name, not chosen by the skin's owner */
    generatedName?: string;
}

export type SkinResponse = GenerateResponse<'skin', SkinDetails> & {}