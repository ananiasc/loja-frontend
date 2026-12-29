const mesmoTexto = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase();

export const contemTexto = (lista: string[], valor: string): boolean =>
  lista.some((item) => mesmoTexto(item, valor));

export const alternarTexto = (lista: string[], valor: string): string[] => {
  if (contemTexto(lista, valor)) return lista.filter((item) => !mesmoTexto(item, valor));
  return [...lista, valor];
};
