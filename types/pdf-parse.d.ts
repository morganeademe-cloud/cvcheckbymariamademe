interface PdfParseResult {
  text: string;
  numpages: number;
  info: Record<string, unknown>;
  metadata: unknown;
  version: string;
}

declare module "pdf-parse" {
  function pdfParse(data: Buffer | Uint8Array, options?: Record<string, unknown>): Promise<PdfParseResult>;
  export default pdfParse;
}

// On importe cette lib interne directement pour contourner le bloc de debug
// du index.js de pdf-parse, qui casse dans les environnements serverless.
declare module "pdf-parse/lib/pdf-parse.js" {
  function pdfParse(data: Buffer | Uint8Array, options?: Record<string, unknown>): Promise<PdfParseResult>;
  export default pdfParse;
}
