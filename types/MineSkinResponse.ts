import type { CodeAndMessage } from "~/types/CodeAndMessage";

export type MineSkinResponse<K extends string, T> = {
    [key in K]: T;
} & {
    success: boolean;
    errors: CodeAndMessage[];
    // older MineSkin API versions may omit this
    warnings?: CodeAndMessage[];
    messages: CodeAndMessage[];
    links: {
        [key: string]: string;
    };
    // HTTP status of the response; set by the web client, not part of the API body
    httpStatus?: number;
};