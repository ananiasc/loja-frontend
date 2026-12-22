import { Component, DestroyRef, ElementRef, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { LinkVazioDirective } from '../../directives/link-vazio/link-vazio.directive';
import { EstadoCarga } from '../../interfaces/estado/estado-carga.enum';
import { OpcaoDto } from '../../interfaces/produto/opcoes-filtro.dto';
import { OrdemProduto } from '../../interfaces/produto/ordem-produto.enum';
import { ProdutoService } from '../../services/produto/produto.service';
import { LIMITE_TEXTO_FILTRO } from '../../utils/constants';
import { IconeComponent } from '../icone/icone.component';

@Component({
  selector: 'app-cabecalho',
  imports: [IconeComponent, LinkVazioDirective, RouterLink],
  templateUrl: './cabecalho.component.html',
  styleUrl: './cabecalho.component.scss',
  host: {
    '(keydown.escape)': 'fecharTudo()',
    '(document:click)': 'fecharCategoriasFora($event)',
  },
})
export class CabecalhoComponent {
  protected readonly menuAberto = signal(false);
  protected readonly buscaAberta = signal(false);
  protected readonly categoriasAbertas = signal(false);
  protected readonly categorias = signal<OpcaoDto[]>([]);
  protected readonly estadoCategorias = signal(EstadoCarga.VAZIO);
  protected readonly EstadoCarga = EstadoCarga;
  protected readonly OrdemProduto = OrdemProduto;
  protected readonly LIMITE_TEXTO_FILTRO = LIMITE_TEXTO_FILTRO;

  private readonly itemLoja = viewChild.required<ElementRef<HTMLElement>>('itemLoja');

  constructor(
    private readonly produtoService: ProdutoService,
    private readonly router: Router,
    private readonly destroyRef: DestroyRef,
  ) {}

  protected alternarMenu(): void {
    this.buscaAberta.set(false);
    this.menuAberto.update((aberto) => !aberto);
  }

  protected alternarBusca(): void {
    this.menuAberto.set(false);
    this.buscaAberta.update((aberta) => !aberta);
  }

  protected alternarCategorias(): void {
    this.categoriasAbertas.update((abertas) => !abertas);
    const pendente =
      this.estadoCategorias() === EstadoCarga.VAZIO || this.estadoCategorias() === EstadoCarga.ERRO;
    if (this.categoriasAbertas() && pendente) this.carregarCategorias();
  }

  protected fecharCategoriasFora(evento: Event): void {
    if (!this.itemLoja().nativeElement.contains(evento.target as Node)) {
      this.categoriasAbertas.set(false);
    }
  }

  protected fecharTudo(): void {
    this.menuAberto.set(false);
    this.buscaAberta.set(false);
    this.categoriasAbertas.set(false);
  }

  protected buscar(evento: Event, texto: string): void {
    evento.preventDefault();
    const busca = texto.trim();
    if (!busca) return;
    this.fecharTudo();
    void this.router.navigate(['/loja'], { queryParams: { busca } });
  }

  private carregarCategorias(): void {
    this.estadoCategorias.set(EstadoCarga.CARREGANDO);
    this.produtoService
      .buscarOpcoesFiltro()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ categorias }) => {
          this.categorias.set(categorias);
          this.estadoCategorias.set(EstadoCarga.PRONTO);
        },
        error: () => this.estadoCategorias.set(EstadoCarga.ERRO),
      });
  }
}
