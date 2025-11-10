import { CabecalhoOrdem } from './../../../interfaces/cabecalho-ordem';
import { Component, OnInit, AfterViewInit, inject, signal, computed, ElementRef, effect } from '@angular/core';
import { trigger, transition, style, animate } from '@angular/animations';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { RegistryOsDialogComponent } from './registry-os-dialog/registry-os-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { UserRole } from '../../../core/models/user-role.enum';
import { AuthService } from '../../../core/services/auth.service';
import { CabecalhoOrdemService } from 'src/app/core/services/cabecalho-ordem.service';
import { ToastService } from '../../../core/services/toast.service';
import { DateFormatterService } from '../../../core/services/date-formatter.service';
import { CurrencyFormatterService } from '../../../core/services/currency-formatter.service';
import { MetricCardComponent } from 'src/app/shared/components/metric-card/metric-card.component';
import { ActionButtonComponent } from 'src/app/shared/components/action-button/action-button.component';
import { formatTime } from 'src/app/shared/utils/time-formatter.util';
import { formatCurrentMonth } from 'src/app/shared/utils/period-formatter.util';
import { MotorAlerta } from 'src/app/interfaces/motor-alerta';
import { NgxMaskDirective } from 'ngx-mask';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { CustomMatPaginatorIntl } from '../../../core/providers/custom-paginator-intl.provider';
import { MetricCardSkeletonComponent } from 'src/app/shared/components/metric-card-skeleton/metric-card-skeleton.component';
import { OsCardSkeletonComponent } from 'src/app/shared/components/os-card-skeleton/os-card-skeleton.component';
import { forkJoin } from 'rxjs';

// Interfaces para estatísticas
interface EngenheiroStats {
  total_os: number;
  os_em_andamento: number;
  os_pendentes: number;
  os_concluidas: number;
  tempo_total_trabalhado: number;
  tempo_total_esta_semana: number;
  os_completadas_este_mes: number;
}

interface AuditorStats {
  total_os: number;
  os_concluidas: number;
  os_em_andamento: number;
  os_pendentes: number;
  os_concluidas_este_mes: number;
  os_concluidas_esta_semana: number;
  taxa_conclusao: number;
}

interface SupervisorStats {
  total_motores: number;
  motores_tbo_proximo: number;
  motores_tbo_expirado: number;
  os_pendentes: number;
  os_em_andamento: number;
  os_concluidas_mes: number;
  total_fornecedores: number;
}

interface AdminStats {
  total_os: number;
  os_concluidas: number;
  os_em_andamento: number;
  os_pendentes: number;
  total_usuarios_ativos: number;
  alertas_criticos: number;
}

@Component({
  selector: 'app-os-list',
  standalone: true,
      imports: [
        CommonModule,
        RouterModule,
        FormsModule,
        TranslateModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatMenuModule,
        MatTooltipModule,
        MatPaginatorModule,
        MetricCardComponent,
        MetricCardSkeletonComponent,
        OsCardSkeletonComponent,
        ActionButtonComponent,
        NgxMaskDirective,
      ],
  templateUrl: './os-list.component.html',
  styleUrls: ['./os-list.component.scss'],
  providers: [
    DecimalPipe,
    {
      provide: MatPaginatorIntl,
      useFactory: (translateService: TranslateService) => {
        const intl = new CustomMatPaginatorIntl();
        intl.setTranslateService(translateService);
        return intl;
      },
      deps: [TranslateService]
    }
  ],
  animations: [
    trigger('listAnimation', [
      transition('* <=> *', [
        style({ opacity: 0, transform: 'translateY(-10px)' }),
        animate(
          '400ms ease-out',
          style({ opacity: 1, transform: 'translateY(0)' })
        ),
      ]),
    ]),
  ],
})
export class OsListComponent implements OnInit, AfterViewInit {
  private cabecalhoOrdemService = inject(CabecalhoOrdemService);
  translate = inject(TranslateService);
  private toast = inject(ToastService);
  private dialog = inject(MatDialog);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private elementRef = inject(ElementRef);
  private auth = inject(AuthService);
  private dateFormatter = inject(DateFormatterService);
  private currencyFormatter = inject(CurrencyFormatterService);
  
  public UserRole = UserRole;
  readonly role: UserRole = this.auth.role();
  readonly isEngenheiro = computed(() => this.role === UserRole.ENGENHEIRO);
  readonly isAuditor = computed(() => this.role === UserRole.AUDITOR);
  readonly isSupervisor = computed(() => this.role === UserRole.SUPERVISOR);
  readonly isAdmin = computed(() => this.role === UserRole.ADMIN);
  readonly canCreate = computed(() => this.role === UserRole.ADMIN || this.role === UserRole.SUPERVISOR);


  // Dados
  readonly osList = signal<CabecalhoOrdem[]>([]);
  readonly stats = signal<EngenheiroStats | AuditorStats | SupervisorStats | AdminStats | null>(null);
  readonly refreshing = signal<boolean>(false);
  readonly today = signal<Date>(new Date());
  readonly isFirstLoad = signal<boolean>(true); // Para controlar quando mostrar skeleton
  readonly statsLoading = signal<boolean>(false); // Loading separado para stats
  readonly osLoading = signal<boolean>(false); // Loading separado para OS

  // Períodos formatados
  currentMonth = formatCurrentMonth(this.dateFormatter);

  // Filtros
  readonly filterText = signal<string>('');
  readonly selectedStatus = signal<'All' | CabecalhoOrdem['status_descricao']>('All');
  readonly dateFrom = signal<Date | null>(null);
  readonly dateTo = signal<Date | null>(null);
  readonly selectedMotor = signal<string | null>(null);
  readonly selectedCliente = signal<string | null>(null);
  readonly selectedEngenheiro = signal<string | null>(null);
  
  // Filtro específico para engenheiro (minhas OS vs todas)
  readonly showOnlyMyOs = signal<boolean>(true); // Por padrão, engenheiro vê apenas suas OS
  
  // Opções para dropdowns (extraídas dos dados)
  readonly motoresOptions = signal<string[]>([]);
  readonly clientesOptions = signal<string[]>([]);
  readonly engenheirosOptions = signal<string[]>([]);
  
  // Lista completa de OS (para engenheiro poder ver todas)
  readonly allOsList = signal<CabecalhoOrdem[]>([]);
  
  // Motores em alerta (TBO próximo ou expirado)
  readonly motoresAlerta = signal<Map<number, { status: 'EXPIRADO' | 'PROXIMO', percentual: number }>>(new Map());
  
  // Filtro de alerta
  readonly showOnlyAlerts = signal<boolean>(false);

  // Paginação
  readonly pageSize = signal<number>(12);
  readonly currentPage = signal<number>(0);
  readonly pageSizeOptions = [12, 24, 48, 96];

  readonly statuses: ('All' | CabecalhoOrdem['status_descricao'])[] = [
    'All',
    'Pendente',
    'Andamento',
    'Concluída',
  ];

  // Verifica se uma OS está em alerta
  readonly isOsInAlert = (os: CabecalhoOrdem): { inAlert: boolean; alertType?: 'TBO_EXPIRADO' | 'TBO_PROXIMO' | 'OS_PENDENTE_CRITICA'; message?: string } => {
    // Verificar se o motor está em alerta
    const motorId = typeof os.motor === 'string' ? parseInt(os.motor, 10) : os.motor;
    if (motorId && !isNaN(motorId)) {
      const motorAlerta = this.motoresAlerta().get(motorId);
      if (motorAlerta) {
        if (motorAlerta.status === 'EXPIRADO') {
          return { 
            inAlert: true, 
            alertType: 'TBO_EXPIRADO',
            message: `Motor com TBO expirado (${motorAlerta.percentual.toFixed(1)}%)`
          };
        } else if (motorAlerta.status === 'PROXIMO') {
          return { 
            inAlert: true, 
            alertType: 'TBO_PROXIMO',
            message: `Motor próximo do TBO (${motorAlerta.percentual.toFixed(1)}%)`
          };
        }
      }
    }

    // Verificar se a OS está pendente há mais de 7 dias
    if (os.status_descricao === 'Pendente' && os.data_abertura) {
      const osDate = this.parseDate(os.data_abertura);
      if (osDate) {
        const daysDiff = Math.floor((this.today().getTime() - osDate.getTime()) / (1000 * 60 * 60 * 24));
        if (daysDiff > 7) {
          return { 
            inAlert: true, 
            alertType: 'OS_PENDENTE_CRITICA',
            message: `OS pendente há ${daysDiff} dias`
          };
        }
      }
    }

    return { inAlert: false };
  };

  // Lista filtrada com todos os filtros
  readonly filteredList = computed(() => {
    let filtered = [...this.osList()];
    const term = this.filterText().toLowerCase();

    // Filtro de status
    if (this.selectedStatus() !== 'All') {
      filtered = filtered.filter(os => os.status_descricao === this.selectedStatus());
    }

    // Filtro de alerta
    if (this.showOnlyAlerts()) {
      filtered = filtered.filter(os => this.isOsInAlert(os).inAlert);
    }

    // Filtro de busca textual
    if (term) {
      filtered = filtered.filter((os) => {
        const formatDate = (date: any) => {
          return this.dateFormatter.formatDate(date);
        };
        return [
          os?.id?.toString() || '',
          "#" + os?.id?.toString() || '',
          "OS #" + os?.id?.toString() || '',
          os.descricao || '',
          os.motor_nome || '',
          os.supervisor || '',
          os.cliente_nome || '',
          os.engenheiro_atuante_nome || '',
          formatDate(os.data_abertura),
          formatDate(os.data_fechamento),
        ].some((field) => field.toLowerCase().includes(term));
      });
    }

    // Filtro de data de abertura
    if (this.dateFrom()) {
      filtered = filtered.filter(os => {
        if (!os.data_abertura) return false;
        const osDate = this.parseDate(os.data_abertura);
        return osDate && osDate >= this.dateFrom()!;
      });
    }

    if (this.dateTo()) {
      filtered = filtered.filter(os => {
        if (!os.data_abertura) return false;
        const osDate = this.parseDate(os.data_abertura);
        return osDate && osDate <= this.dateTo()!;
      });
    }

    // Filtro de motor
    if (this.selectedMotor()) {
      filtered = filtered.filter(os => os.motor_nome === this.selectedMotor());
    }

    // Filtro de cliente
    if (this.selectedCliente()) {
      filtered = filtered.filter(os => os.cliente_nome === this.selectedCliente());
    }

    // Filtro de engenheiro
    if (this.selectedEngenheiro()) {
      filtered = filtered.filter(os => os.engenheiro_atuante_nome === this.selectedEngenheiro());
    }

    // Ordenação: OS com alerta primeiro, depois por mais recente (por ID)
    return filtered.sort((a, b) => {
      const alertA = this.isOsInAlert(a);
      const alertB = this.isOsInAlert(b);
      
      // OS com alerta primeiro
      if (alertA.inAlert && !alertB.inAlert) return -1;
      if (!alertA.inAlert && alertB.inAlert) return 1;
      
      // Dentro do mesmo grupo, ordenar por ID (mais recente primeiro)
      const idA = a.id || 0;
      const idB = b.id || 0;
      return idB - idA;
    });
  });

  // Lista paginada
  readonly paginatedList = computed(() => {
    const filtered = this.filteredList();
    if (!filtered || filtered.length === 0) {
      return [];
    }
    
    const currentPageIndex = this.currentPage();
    const pageSize = this.pageSize();
    const start = currentPageIndex * pageSize;
    const end = start + pageSize;
    
    return filtered.slice(start, end);
  });

  // Total de páginas (não usado diretamente, mas útil para debug)
  readonly totalPages = computed(() => {
    return Math.ceil(this.filteredList().length / this.pageSize());
  });

  // Total de itens filtrados
  readonly totalFiltered = computed(() => {
    return this.filteredList().length;
  });

  ngOnInit() {
    this.loadData();
    setInterval(() => {
      this.today.set(new Date());
    }, 1000);

    // Verificar query parameters para abrir OS diretamente ou criar nova
    this.route.queryParams.subscribe((params: { [key: string]: string }) => {
      if (params['osId']) {
        const osId = Number(params['osId']);
        // Limpar query params
        this.router.navigate([], {
          relativeTo: this.route,
          queryParams: {},
          replaceUrl: true
        });
        // Buscar OS e abrir modal
        this.cabecalhoOrdemService.buscarPorId(osId).subscribe({
          next: (os: CabecalhoOrdem) => {
            setTimeout(() => {
              this.openRegistryOsDialog(os);
            }, 300);
          },
          error: (err: unknown) => {
            console.error('Erro ao buscar OS:', err);
            this.toast.error('orderList.errorLoading');
          }
        });
      } else if (params['openModal'] === 'create') {
        // Limpar query params
        this.router.navigate([], {
          relativeTo: this.route,
          queryParams: {},
          replaceUrl: true
        });
        // Abrir modal de criação
        setTimeout(() => {
          this.openRegistryOsDialog();
        }, 300);
      }
    });
  }

  ngAfterViewInit() {
    this.setupScrollAnimations();
  }

  setupScrollAnimations() {
    if (typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.01, rootMargin: '50px' } // Threshold mais baixo e margem para detectar mais cedo
      );

      // Aguardar um pouco mais para garantir que o DOM está renderizado
      setTimeout(() => {
        const elements = this.elementRef.nativeElement.querySelectorAll('.scroll-reveal');
        elements.forEach((element: HTMLElement) => {
          // Se o elemento já está visível, adicionar is-visible imediatamente
          const rect = element.getBoundingClientRect();
          const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
          if (isVisible) {
            element.classList.add('is-visible');
          } else {
            observer.observe(element);
          }
        });
      }, 300);
    } else {
      // Fallback: se IntersectionObserver não estiver disponível, mostrar todos após delay
      setTimeout(() => {
        this.elementRef.nativeElement
          .querySelectorAll('.scroll-reveal')
          .forEach((element: HTMLElement) => {
            element.classList.add('is-visible');
          });
      }, 500);
    }
  }

  loadData(showLoading: boolean = true) {
    const isFirstLoad = this.isFirstLoad();
    const isRefresh = !isFirstLoad && !showLoading;

    if (isRefresh) {
      this.refreshing.set(true);
    }

    // Carregar stats e OS em paralelo desde o início (não há dependência entre eles)
    let statsLoaded = false;
    let osLoaded = false;

    const checkComplete = () => {
      if (statsLoaded && osLoaded) {
        // Carregar motores em alerta após OS carregar (depende de OS para filtrar)
        if (this.role === UserRole.SUPERVISOR || this.role === UserRole.ADMIN || this.role === UserRole.AUDITOR) {
          this.loadMotoresAlerta();
        }

        if (isFirstLoad) {
          this.isFirstLoad.set(false);
        }

        if (isRefresh) {
          setTimeout(() => {
            this.refreshing.set(false);
          }, 200);
        }
      }
    };

    // Carregar stats e OS em paralelo
    this.loadStats(isFirstLoad, () => {
      statsLoaded = true;
      checkComplete();
    });

    this.loadOs(isFirstLoad, () => {
      osLoaded = true;
      checkComplete();
    });
  }

  private loadStats(isFirstLoad: boolean, callback: () => void) {
    // Apenas mostrar loading state no primeiro carregamento
    if (isFirstLoad) {
      this.statsLoading.set(true);
    }

    const startTime = Date.now();
    const loadStatsObservable = 
      this.role === UserRole.ENGENHEIRO ? this.cabecalhoOrdemService.getEstatisticasEngenheiro() :
      this.role === UserRole.AUDITOR ? this.cabecalhoOrdemService.getEstatisticasAuditor() :
      this.role === UserRole.SUPERVISOR ? this.cabecalhoOrdemService.getEstatisticasSupervisor() :
      this.role === UserRole.ADMIN ? this.cabecalhoOrdemService.getEstatisticasAdmin() :
      null;

    if (!loadStatsObservable) {
      if (isFirstLoad) {
        this.statsLoading.set(false);
      }
      callback();
      return;
    }

    loadStatsObservable.subscribe({
      next: (stats: EngenheiroStats | AuditorStats | SupervisorStats | AdminStats) => {
        const loadTime = Date.now() - startTime;
        
        // Para primeiro carregamento, controlar timing para evitar flicker
        if (isFirstLoad) {
          // Se carregamento foi muito rápido (< 300ms), aguardar um pouco
          if (loadTime < 300) {
            setTimeout(() => {
              this.stats.set(stats);
              this.statsLoading.set(false);
              callback();
            }, Math.max(0, 300 - loadTime));
          } else {
            this.stats.set(stats);
            this.statsLoading.set(false);
            callback();
          }
        } else {
          // Para refresh, apenas atualizar dados sem mostrar skeleton
          this.stats.set(stats);
          callback();
        }
      },
      error: (err) => {
        console.error('Erro ao carregar estatísticas:', err);
        if (isFirstLoad) {
          this.statsLoading.set(false);
        }
        callback();
      }
    });
  }

  private loadOs(isFirstLoad: boolean, callback: () => void) {
    // Apenas mostrar loading state no primeiro carregamento
    if (isFirstLoad) {
      this.osLoading.set(true);
    }

    const startTime = Date.now();

    if (this.role === UserRole.ENGENHEIRO) {
      // Carregar minhas OS
      this.cabecalhoOrdemService.listarPorEngenheiro().subscribe({
        next: (minhasOrdens) => {
          // Carregar todas as OS também
          this.cabecalhoOrdemService.listar().subscribe({
            next: (todasOrdens) => {
              const loadTime = Date.now() - startTime;
              this.allOsList.set(todasOrdens);
              // Por padrão, mostrar apenas minhas OS
              if (this.showOnlyMyOs()) {
                this.osList.set(minhasOrdens);
                this.extractFilterOptions(minhasOrdens);
              } else {
                this.osList.set(todasOrdens);
                this.extractFilterOptions(todasOrdens);
              }
              // Resetar página quando novos dados são carregados
              this.currentPage.set(0);
              
              // Para primeiro carregamento, controlar timing
              if (isFirstLoad) {
                if (loadTime < 300) {
                  setTimeout(() => {
                    this.osLoading.set(false);
                    callback();
                  }, Math.max(0, 300 - loadTime));
                } else {
                  this.osLoading.set(false);
                  callback();
                }
              } else {
                // Para refresh, apenas atualizar dados
                callback();
              }
            },
            error: (err) => {
              console.error('Erro ao carregar todas as OS:', err);
              // Fallback: usar apenas minhas OS
              this.osList.set(minhasOrdens);
              this.extractFilterOptions(minhasOrdens);
              this.currentPage.set(0);
              if (isFirstLoad) {
                this.osLoading.set(false);
              }
              callback();
            }
          });
        },
        error: (err) => {
          console.error('Erro ao carregar OS do engenheiro:', err);
          if (isFirstLoad) {
            this.osLoading.set(false);
          }
          callback();
        }
      });
    } else {
      this.cabecalhoOrdemService.listar().subscribe({
        next: (ordens) => {
          const loadTime = Date.now() - startTime;
          this.osList.set(ordens);
          this.extractFilterOptions(ordens);
          // Resetar página quando novos dados são carregados
          this.currentPage.set(0);
          
          // Para primeiro carregamento, controlar timing
          if (isFirstLoad) {
            if (loadTime < 300) {
              setTimeout(() => {
                this.osLoading.set(false);
                callback();
              }, Math.max(0, 300 - loadTime));
            } else {
              this.osLoading.set(false);
              callback();
            }
          } else {
            // Para refresh, apenas atualizar dados
            callback();
          }
        },
        error: (err) => {
          console.error('Erro ao carregar OS:', err);
          if (isFirstLoad) {
            this.osLoading.set(false);
          }
          callback();
        }
      });
    }
  }

  extractFilterOptions(osList: CabecalhoOrdem[]) {
    // Extrair motores únicos
    const motores = [...new Set(osList.map(os => os.motor_nome).filter(Boolean))] as string[];
    this.motoresOptions.set(motores.sort());

    // Extrair clientes únicos
    const clientes = [...new Set(osList.map(os => os.cliente_nome).filter(Boolean))] as string[];
    this.clientesOptions.set(clientes.sort());

    // Extrair engenheiros únicos
    const engenheiros = [...new Set(osList.map(os => os.engenheiro_atuante_nome).filter(Boolean))] as string[];
    this.engenheirosOptions.set(engenheiros.sort());
  }

  refreshData(): void {
    if (this.refreshing()) {
      return;
    }

    this.refreshing.set(true);
    
    // Criar observables para stats e OS
    const loadStatsObservable = 
      this.role === UserRole.ENGENHEIRO ? this.cabecalhoOrdemService.getEstatisticasEngenheiro() :
      this.role === UserRole.AUDITOR ? this.cabecalhoOrdemService.getEstatisticasAuditor() :
      this.role === UserRole.SUPERVISOR ? this.cabecalhoOrdemService.getEstatisticasSupervisor() :
      this.role === UserRole.ADMIN ? this.cabecalhoOrdemService.getEstatisticasAdmin() :
      null;

    const loadOsObservable = this.role === UserRole.ENGENHEIRO
      ? this.cabecalhoOrdemService.listarPorEngenheiro()
      : this.cabecalhoOrdemService.listar();

    // Combinar observables com tipos explícitos
    let combinedObservable: any;
    
    if (this.role === UserRole.ENGENHEIRO) {
      if (loadStatsObservable) {
        // 3 observables: stats, minhas OS, todas OS
        combinedObservable = forkJoin({
          stats: loadStatsObservable,
          minhasOs: loadOsObservable,
          todasOs: this.cabecalhoOrdemService.listar()
        });
      } else {
        // 2 observables: minhas OS, todas OS
        combinedObservable = forkJoin({
          minhasOs: loadOsObservable,
          todasOs: this.cabecalhoOrdemService.listar()
        });
      }
    } else {
      if (loadStatsObservable) {
        // 2 observables: stats, OS
        combinedObservable = forkJoin({
          stats: loadStatsObservable,
          os: loadOsObservable
        });
      } else {
        // 1 observable: OS
        combinedObservable = forkJoin({
          os: loadOsObservable
        });
      }
    }

    // Usar toast observe para feedback
    combinedObservable
      .pipe(
        this.toast.observe({
          loading: 'common.refreshing',
          success: 'common.refreshSuccess',
          error: 'common.refreshError'
        })
      )
      .subscribe({
        next: (results: any) => {
          // Processar resultados
          if (results.stats) {
            this.stats.set(results.stats as EngenheiroStats | AuditorStats | SupervisorStats | AdminStats);
          }
          
          if (this.role === UserRole.ENGENHEIRO) {
            const minhasOrdens = results.minhasOs as CabecalhoOrdem[];
            const todasOrdens = results.todasOs as CabecalhoOrdem[];
            this.allOsList.set(todasOrdens);
            if (this.showOnlyMyOs()) {
              this.osList.set(minhasOrdens);
              this.extractFilterOptions(minhasOrdens);
            } else {
              this.osList.set(todasOrdens);
              this.extractFilterOptions(todasOrdens);
            }
          } else {
            const ordens = results.os as CabecalhoOrdem[];
            this.osList.set(ordens);
            this.extractFilterOptions(ordens);
          }
          
          this.currentPage.set(0);
          
          // Carregar motores em alerta se necessário
          if (this.role === UserRole.SUPERVISOR || this.role === UserRole.ADMIN || this.role === UserRole.AUDITOR) {
            this.loadMotoresAlerta();
          }
          
          this.refreshing.set(false);
        },
        error: (err: unknown) => {
          console.error('Erro ao atualizar dados:', err);
          this.refreshing.set(false);
        }
      });
  }

  parseDate(date: Date | string | null | undefined): Date | null {
    if (!date) return null;
    try {
      if (typeof date === 'string') {
        // Backend envia datas no formato ISO (YYYY-MM-DD) ou pode vir formatada
        // Tentar parsear como ISO primeiro (formato mais comum do backend)
        if (date.match(/^\d{4}-\d{2}-\d{2}/)) {
          // Formato ISO: YYYY-MM-DD
          const parsed = new Date(date + 'T00:00:00'); // Adiciona hora para evitar problemas de timezone
          if (!isNaN(parsed.getTime())) {
            return parsed;
          }
        }
        
        // Tentar parsear como Date padrão
        const parsed = new Date(date);
        if (!isNaN(parsed.getTime())) {
          return parsed;
        }
        
        // Tentar formato brasileiro DD/MM/YYYY
        const parts = date.split('/');
        if (parts.length === 3) {
          const day = parseInt(parts[0], 10);
          const month = parseInt(parts[1], 10) - 1;
          const year = parseInt(parts[2], 10);
          if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
            return new Date(year, month, day);
          }
        }
        
        return null;
      }
      return date instanceof Date ? date : null;
    } catch {
      return null;
    }
  }

  openFilterDialog() {
    // Por enquanto, os filtros estão disponíveis inline na UI
    // Futuramente podemos criar um modal de filtros específico para OS
  }

  onSearch(text: string) {
    this.filterText.set(text);
    this.currentPage.set(0); // Reset para primeira página ao filtrar
  }

  onStatusFilter(status: 'All' | CabecalhoOrdem['status_descricao']) {
    this.selectedStatus.set(status);
    this.currentPage.set(0); // Reset para primeira página ao filtrar
  }

  onDateFromChange(dateString: string) {
    const date = this.parseDateFromInput(dateString);
    this.dateFrom.set(date);
    this.currentPage.set(0);
  }

  onDateToChange(dateString: string) {
    const date = this.parseDateFromInput(dateString);
    this.dateTo.set(date);
    this.currentPage.set(0);
  }

  onMotorChange(motor: string | null) {
    this.selectedMotor.set(motor);
    this.currentPage.set(0);
  }

  onClienteChange(cliente: string | null) {
    this.selectedCliente.set(cliente);
    this.currentPage.set(0);
  }

  onEngenheiroChange(engenheiro: string | null) {
    this.selectedEngenheiro.set(engenheiro);
    this.currentPage.set(0);
  }

  loadMotoresAlerta() {
    // Carregar todos os motores em alerta (sem limite para ter lista completa)
    this.cabecalhoOrdemService.listarMotoresAlerta(1000).subscribe({
      next: (motores: MotorAlerta[]) => {
        const alertaMap = new Map<number, { status: 'EXPIRADO' | 'PROXIMO', percentual: number }>();
        motores.forEach(motor => {
          if (motor.id) {
            alertaMap.set(motor.id, {
              status: motor.status_alerta === 'EXPIRADO' ? 'EXPIRADO' : 'PROXIMO',
              percentual: motor.percentual_tbo
            });
          }
        });
        this.motoresAlerta.set(alertaMap);
      },
      error: (err) => {
        console.error('Erro ao carregar motores em alerta:', err);
        // Não é crítico, apenas logar o erro
      }
    });
  }

  toggleAlertFilter() {
    this.showOnlyAlerts.set(!this.showOnlyAlerts());
    this.currentPage.set(0);
  }

  clearFilters() {
    this.filterText.set('');
    this.selectedStatus.set('All');
    this.dateFrom.set(null);
    this.dateTo.set(null);
    this.selectedMotor.set(null);
    this.selectedCliente.set(null);
    this.selectedEngenheiro.set(null);
    this.showOnlyAlerts.set(false);
    this.currentPage.set(0);
  }

  toggleOsType(onlyMyOs: boolean) {
    this.showOnlyMyOs.set(onlyMyOs);
    this.currentPage.set(0);
    
    // Se for engenheiro, atualizar a lista baseado no filtro
    if (this.role === UserRole.ENGENHEIRO && this.allOsList().length > 0) {
      if (onlyMyOs) {
        // Carregar apenas minhas OS
        this.cabecalhoOrdemService.listarPorEngenheiro().subscribe({
          next: (ordens) => {
            this.osList.set(ordens);
            this.extractFilterOptions(ordens);
            this.currentPage.set(0);
          },
          error: (err) => {
            console.error('Erro ao carregar minhas OS:', err);
          }
        });
      } else {
        // Mostrar todas as OS
        this.osList.set(this.allOsList());
        this.extractFilterOptions(this.allOsList());
        this.currentPage.set(0);
      }
    }
  }

  formatDateForInput(date: Date): string {
    if (!date || !(date instanceof Date) || isNaN(date.getTime())) {
      return '';
    }
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  parseDateFromInput(dateString: string): Date | null {
    if (!dateString) {
      return null;
    }
    // Input com máscara retorna formato DD/MM/YYYY
    const parts = dateString.split('/');
    if (parts.length === 3) {
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const year = parseInt(parts[2], 10);
      if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
        const date = new Date(year, month, day);
        if (!isNaN(date.getTime())) {
          return date;
        }
      }
    }
    return null;
  }

  onPageChange(event: PageEvent) {
    this.currentPage.set(event.pageIndex);
    if (event.pageSize !== this.pageSize()) {
      this.pageSize.set(event.pageSize);
      this.currentPage.set(0); // Reset para primeira página quando mudar pageSize
    }
    // Scroll para o topo da lista
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  createOs() {
    this.openRegistryOsDialog();
  }

  viewOs(os: CabecalhoOrdem) {
    const CabecalhoOrdem: CabecalhoOrdem = {
      ...os,
    };
    this.openRegistryOsDialog(CabecalhoOrdem);
  }

  openRegistryOsDialog(os?: CabecalhoOrdem) {
    const dialogRef = this.dialog.open(RegistryOsDialogComponent, {
      width: '100%',
      maxWidth: '700px',
      data: { os },
    });
    dialogRef.afterClosed().subscribe((result?: CabecalhoOrdem) => {
      if (!result) return;
      setTimeout(() => {
        this.loadData(false);
      }, 100);
    });
  }

  trackByOsId(_: number, os: CabecalhoOrdem) {
    return os.id;
  }

  changeStatus(os: CabecalhoOrdem, status: CabecalhoOrdem['status']) {
    this.cabecalhoOrdemService
      .atualizarStatus(Number(os.id), status)
      .pipe(
        this.toast.observe({
          loading: 'common.updating',
          success: 'success.generic',
          error: 'error.generic'
        })
      )
      .subscribe({
        next: () => {
          setTimeout(() => {
            this.loadData(false);
          }, 100);
        },
        error: (err: { error: any }) => {
          console.error('Erro ao alterar status:', err);
        },
      });
  }

  formatTime(seconds: number): string {
    return formatTime(seconds);
  }

  formatTaxaConclusao(): string {
    const stats = this.stats();
    if (!stats || !('taxa_conclusao' in stats)) return '0%';
    const taxa = (stats as AuditorStats).taxa_conclusao;
    return `${taxa.toFixed(1)}%`;
  }

  // Métodos helper para acessar propriedades das stats no template
  getEngenheiroStats(): EngenheiroStats | null {
    return this.isEngenheiro() ? (this.stats() as EngenheiroStats) : null;
  }

  getAuditorStats(): AuditorStats | null {
    return this.isAuditor() ? (this.stats() as AuditorStats) : null;
  }

  getSupervisorStats(): SupervisorStats | null {
    return this.isSupervisor() ? (this.stats() as SupervisorStats) : null;
  }

  getAdminStats(): AdminStats | null {
    return this.isAdmin() ? (this.stats() as AdminStats) : null;
  }
  
  /**
   * Faz download do PDF da ordem de serviço
   * @param os Ordem de serviço para download do PDF
   */
  downloadPdf(os: any): void {
    if (!os || !os.id) {
      this.toast.error('error.generic');
      return;
    }
    
    try {
      this.cabecalhoOrdemService.downloadOrdemServicoPdf(os.id);
      this.toast.info('orderList.pdfDownloadStarted');
    } catch (error) {
      console.error('Erro ao fazer download do PDF:', error);
      this.toast.error('error.download');
    }
  }

  formatDate(date: Date | string | null | undefined): string {
    return this.dateFormatter.formatDate(date);
  }

  formatLongDate(date: Date | string | null | undefined): string {
    return this.dateFormatter.formatDate(date, {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

  formatCurrency(value: number | string | null | undefined): string {
    return this.currencyFormatter.formatCurrency(value);
  }

  getCurrencySymbol(): string {
    return this.currencyFormatter.getSymbol();
  }
}
