/**
 * A small tokenizer for highlighting the usage examples on the skin page.
 * It only knows the syntax those examples use: Minecraft commands (with SNBT and text components),
 * Java and JSON. It is not a full parser; text it does not recognise becomes a "text" token.
 */

export type CodeLang = 'command' | 'java' | 'json';

export type TokenType =
    'text'
    | 'punct'
    | 'string'
    | 'number'
    | 'keyword'
    | 'comment'
    | 'type'
    | 'key'
    | 'command'
    | 'selector'
    | 'id';

export interface CodeToken {
    type: TokenType;
    text: string;
    /** Set on string tokens whose content is a long base64 value, such as the texture value or signature. */
    blob?: boolean;
}

const JAVA_KEYWORDS = new Set([
    'abstract', 'boolean', 'break', 'byte', 'case', 'catch', 'char', 'class', 'continue', 'default', 'do',
    'double', 'else', 'enum', 'extends', 'false', 'final', 'finally', 'float', 'for', 'if', 'implements',
    'import', 'instanceof', 'int', 'interface', 'long', 'new', 'null', 'package', 'private', 'protected',
    'public', 'return', 'short', 'static', 'super', 'switch', 'this', 'throw', 'throws', 'true', 'try',
    'var', 'void', 'while'
]);

const BLOB_MIN_LENGTH = 100;
const BLOB_PATTERN = /^[A-Za-z0-9+/]+=*$/;
const NUMBER_PATTERN = /^-?\d+(\.\d+)?[bBsSlLfFdD]?$/;

/**
 * Returns "json" when the text is a JSON object or array, otherwise the fallback.
 * This lets a wrapper show a JSON example (such as a loot table) without the format declaring its language.
 */
export function detectLang(text: string, fallback: CodeLang): CodeLang {
    const trimmed = text.trim();
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
        try {
            JSON.parse(trimmed);
            return 'json';
        } catch (e) {
            // not JSON
        }
    }
    return fallback;
}

export function tokenize(text: string, lang: CodeLang): CodeToken[] {
    const tokens: CodeToken[] = [];
    const push = (type: TokenType, value: string, blob?: boolean) => {
        const last = tokens[tokens.length - 1];
        if (last && last.type === type && !blob && !last.blob && (type === 'text' || type === 'punct')) {
            last.text += value;
        } else {
            tokens.push(blob ? {type, text: value, blob} : {type, text: value});
        }
    };

    // A command starts at the beginning of a line, after optional indentation and an optional slash.
    let atLineStart = true;
    let i = 0;
    while (i < text.length) {
        const c = text[i];
        const rest = text.substring(i);

        if (c === '\n') {
            push('text', c);
            atLineStart = true;
            i++;
            continue;
        }
        if (c === ' ' || c === '\t' || c === '\r') {
            push('text', c);
            i++;
            continue;
        }

        if (lang === 'java' && rest.startsWith('//')) {
            const end = text.indexOf('\n', i);
            const comment = end === -1 ? rest : text.substring(i, end);
            push('comment', comment);
            i += comment.length;
            continue;
        }
        if (lang === 'java' && rest.startsWith('/*')) {
            const end = text.indexOf('*/', i + 2);
            const comment = end === -1 ? rest : text.substring(i, end + 2);
            push('comment', comment);
            i += comment.length;
            continue;
        }

        if (c === '"' || (c === '\'' && lang !== 'json')) {
            let j = i + 1;
            while (j < text.length && text[j] !== c && text[j] !== '\n') {
                j += text[j] === '\\' ? 2 : 1;
            }
            const str = text.substring(i, Math.min(j + 1, text.length));
            const content = str.substring(1, str.length - 1);
            const isKey = lang === 'json' && /^\s*:/.test(text.substring(i + str.length));
            const blob = content.length >= BLOB_MIN_LENGTH && BLOB_PATTERN.test(content);
            push(isKey ? 'key' : 'string', str, blob || undefined);
            atLineStart = false;
            i += str.length;
            continue;
        }

        if (lang === 'command' && atLineStart) {
            const match = /^\/?[a-z_]+/.exec(rest);
            if (match) {
                push('command', match[0]);
                atLineStart = false;
                i += match[0].length;
                continue;
            }
        }
        atLineStart = false;

        if (lang === 'command' && c === '@') {
            const match = /^@[a-z]/.exec(rest);
            if (match) {
                push('selector', match[0]);
                i += match[0].length;
                continue;
            }
        }

        // In Java, dots and minus signs separate words (UUID.fromString, a-b); in commands they can be part of
        // a word, such as an unquoted UUID.
        const word = (lang === 'java' ? /^[A-Za-z0-9_]+/ : /^[A-Za-z0-9_.+-]+/).exec(rest);
        if (word) {
            let value = word[0];
            let type: TokenType = 'text';
            const after = text.substring(i + value.length);
            if (NUMBER_PATTERN.test(value)) {
                type = 'number';
            } else if (lang === 'command') {
                const namespaced = /^:[a-z0-9_./-]+/.exec(after);
                if (namespaced && /^[a-z0-9_.-]+$/.test(value)) {
                    // A namespaced id such as minecraft:player_head
                    value += namespaced[0];
                    type = 'id';
                } else if (/^[:=]/.test(after)) {
                    type = 'key';
                }
            } else if (lang === 'java') {
                if (JAVA_KEYWORDS.has(value)) {
                    type = 'keyword';
                } else if (/^[A-Z]/.test(value) && !/^[A-Z][A-Z0-9_]+$/.test(value)) {
                    type = 'type';
                }
            } else if (lang === 'json' && (value === 'true' || value === 'false' || value === 'null')) {
                type = 'keyword';
            }
            push(type, value);
            i += value.length;
            continue;
        }

        push('punct', c);
        i++;
    }
    return tokens;
}
