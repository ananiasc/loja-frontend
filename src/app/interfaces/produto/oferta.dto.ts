export interface OfertaDto {
  preco: number;
  precoOriginal: number | null;
  percentualDesconto: number | null;
  disponivel: boolean;
  imagens: string[];
}
