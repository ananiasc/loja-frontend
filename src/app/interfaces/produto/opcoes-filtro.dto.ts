export interface OpcaoDto {
  nome: string;
  slug: string;
}

export interface CorDto {
  nome: string;
  hex: string;
}

export interface OpcoesFiltroDto {
  categorias: OpcaoDto[];
  estilos: OpcaoDto[];
  marcas: OpcaoDto[];
  cores: CorDto[];
  tamanhos: string[];
  precoMinimo: number | null;
  precoMaximo: number | null;
}
