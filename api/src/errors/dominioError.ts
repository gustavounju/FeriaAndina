export type CodigoErrorDominio =
  | "PARAMETRO_INVALIDO"
  | "DATOS_INVALIDOS"
  | "FILTRO_INVALIDO"
  | "ESTADO_INVALIDO"
  | "COOPERATIVA_NO_ENCONTRADA"
  | "PRODUCTO_NO_ENCONTRADO"
  | "PEDIDO_NO_ENCONTRADO"
  | "PRODUCTO_DE_OTRA_COOPERATIVA"
  | "STOCK_INSUFICIENTE"
  | "TRANSICION_INVALIDA"
  | "PRODUCTO_INACTIVO";

export class DominioError extends Error {
  public readonly statusCode: number;
  public readonly code: CodigoErrorDominio;
  public readonly details?: Record<string, unknown>;

  public constructor(
    statusCode: number,
    code: CodigoErrorDominio,
    message: string,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "DominioError";
    this.statusCode = statusCode;
    this.code = code;
    if (details !== undefined) {
      this.details = details;
    }
  }
}
