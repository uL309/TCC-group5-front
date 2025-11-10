// Removido bloco duplicado de declaração de classe e getters fora do local correto
import {
  animate,
  query,
  stagger,
  style,
  transition,
  trigger,
} from '@angular/animations';
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { NgxMaskDirective } from 'ngx-mask';
import { ToastService } from '../../../../core/services/toast.service';
import { forkJoin } from 'rxjs';
import { CabecalhoOrdemService } from 'src/app/core/services/cabecalho-ordem.service';
import { ClienteService } from 'src/app/core/services/cliente.service';
import { MotorService } from 'src/app/core/services/motor.service';
import { DateFormatterService } from '../../../../core/services/date-formatter.service';
import { CurrencyFormatterService } from '../../../../core/services/currency-formatter.service';
import { CabecalhoOrdem } from 'src/app/interfaces/cabecalho-ordem';
import { Motor } from 'src/app/interfaces/motor';
import { FileUploadComponent } from 'src/app/shared/file-upload/file-upload.component';
import { UserRole } from '../../../../core/models/user-role.enum';
import { AuthService } from '../../../../core/services/auth.service';
import {
  AddPieceDialogComponent,
  PieceData,
} from './add-piece-dialog.component';
import { ConfirmTboDialogComponent } from './confirm-tbo-dialog.component';

@Component({
  selector: 'app-registry-os-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatDividerModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatDialogModule,
    MatAutocompleteModule,
    TranslateModule,
    NgxMaskDirective,
    FileUploadComponent,
    MatTabsModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './registry-os-dialog.component.html',
  styleUrls: ['./registry-os-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    trigger('staggerInputs', [
      transition(':enter', [
        query('.stagger-input', [
          style({ opacity: 0, transform: 'translateY(10px)' }),
          stagger(40, [
            animate(
              '0.2s cubic-bezier(0.4,0,0.2,1)',
              style({ opacity: 1, transform: 'none' })
            ),
          ]),
        ]),
      ]),
    ]),
  ],
})
export class RegistryOsDialogComponent implements OnInit {
  activeTabIndex = 0;
  get selectedEngine() {
    const id = this.form?.get('engine')?.value;
    return this.engines.find(e => e.id === id) || null;
  }

  get selectedRequester() {
    return this.engines.find(e => e.id === this.form.controls['engine'].value)?.cliente_nome || null;
  }

  get selectedStatus() {
    const id = this.form?.get('status')?.value;
    return this.statuses.find(s => s.id === id) || null;
  }
  attachedFiles: File[] = [];
  translate = inject(TranslateService);
  private toast = inject(ToastService);
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<RegistryOsDialogComponent>);
  private cabecalhoOrdemService = inject(CabecalhoOrdemService);
  private motorService = inject(MotorService);
  private clienteService = inject(ClienteService);
  protected data = inject(MAT_DIALOG_DATA) as { os?: CabecalhoOrdem };
  protected id = this.data.os?.id || null;
  private auth = inject(AuthService);
  private dialog = inject(MatDialog);
  private dateFormatter = inject(DateFormatterService);
  private currencyFormatter = inject(CurrencyFormatterService);
  public UserRole = UserRole;
  readonly role: UserRole = this.auth.role();
  public cdr = inject(ChangeDetectorRef);
  originalData: CabecalhoOrdem | undefined;
  shouldHidePieceActions: boolean = false;

  form!: FormGroup;
  engines: Motor[] = [];
  loading = signal<boolean>(false);
  statuses = [
    { id: 0, status_nome: 'Pendente' },
    { id: 1, status_nome: 'Andamento' },
    { id: 2, status_nome: 'Concluída' },
  ];

  ngOnInit() {
    this.form = this.fb.group({
      engine: [
        {
          value: '',
          disabled: this.role === UserRole.ENGENHEIRO,
        },
        Validators.required,
      ],
  requester: [{ value: '', disabled: true }],
      date: [
        {
          value: new Date(),
          disabled: this.role === UserRole.ENGENHEIRO,
        },
        Validators.required,
      ],
      status: [0, Validators.required],
      description: [''],
      pieces: this.fb.array([]), // inicia com array vazio
      hours: [0, Validators.min(0)],
      horas_operacao: [0, Validators.min(0)],
      type: ['', Validators.required],
      valor_hora: [0, Validators.compose([Validators.min(0), Validators.pattern(/^\d+(\.\d{1,2})?$/)])],
      engenheiro_atuante_nome: [{ value: '', disabled: true }],
      hours_tbo: [0],
    });
    this.form.get('engine')?.valueChanges.subscribe((engineId) => {
      const selectedEngine = this.engines.find(e => e.id === engineId);
      if (selectedEngine) {
        // Atualiza TBO
        this.form.get('hours_tbo')?.setValue(selectedEngine.tbo ?? 0);
        // Atualiza horas de operação
        this.form.get('horas_operacao')?.setValue(selectedEngine.horas_operacao ?? 0);
        // Atualiza cliente
        this.form.get('requester')?.setValue(selectedEngine.cliente_nome ?? '');
      } else {
        this.form.get('hours_tbo')?.setValue(0);
        this.form.get('horas_operacao')?.setValue(0);
        this.form.get('requester')?.setValue('');
      }
    });
    if (this.role === UserRole.AUDITOR) {
      this.form.disable();
    }

    // Se for uma ordem existente, carregar os anexos existentes
    if (this.id) {
      this.carregarAnexosExistentes(this.id);
    }

    const requests: {
      engines: ReturnType<MotorService['listar']>;
      os?: ReturnType<CabecalhoOrdemService['buscarPorId']>;
    } = {
      engines: this.motorService.listar(),
    };

    if (this.id) {
      requests.os = this.cabecalhoOrdemService.buscarPorId(this.id);
      // A função carregarAnexosExistentes já foi chamada no ngOnInit
    }

    this.loading.set(true);
    forkJoin(requests).subscribe({
      next: (results) => {
        this.engines = results.engines;

        const resultsWithOs = results as typeof results & {
          os?: CabecalhoOrdem;
        };
        if (resultsWithOs.os) {
          if (resultsWithOs.os?.status === 2) {
            this.form.disable();
            this.shouldHidePieceActions = true;
            if (this.role == UserRole.SUPERVISOR || this.role == UserRole.ADMIN) {
              this.form.get('status')?.enable();
            }
          }
          this.originalData = resultsWithOs.os;
          const piecesArray = this.fb.array(
            (resultsWithOs.os?.linhas || []).map((p) =>
              this.fb.group({
                piece: [p.peca, Validators.required],
                name: [p.peca_nome],
                quantity: [p?.quantidade[0], Validators.min(0)],
                hours: [p.tempo_gasto || 0, Validators.min(0)],
                engineer: [p.engenheiro || ''],
              })
            )
          );

          this.form.patchValue({
            engine: parseInt(resultsWithOs.os.motor),
            requester: resultsWithOs.os.cliente_nome ?? '',
            date: new Date(resultsWithOs.os.data_abertura),
            status: resultsWithOs.os.status,
            description: resultsWithOs.os.descricao,
            hours: resultsWithOs.os.tempo_usado || 0,
            valor_hora: resultsWithOs.os.valor_hora || 0,
            engenheiro_atuante_nome: resultsWithOs.os.engenheiro_atuante_nome || '',
            type: resultsWithOs.os.tipo,
          });

          this.form.setControl('pieces', piecesArray);
        }
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Erro ao carregar dados:', err);
        this.loading.set(false);
        this.toast.error('error.generic');
      },
    });
  }

  get pieces(): FormArray {
    return this.form.get('pieces') as FormArray;
  }

  get exibeStatus(): boolean {
    return this.role === UserRole.ADMIN || (this.id !== null && this.role !== UserRole.ENGENHEIRO);
  }

  get isOrdemConcluida(): boolean {
    return this.form.get('status')?.value === 2;
  }

  openAddPieceDialog(index?: number) {
    const initial: PieceData =
      index !== undefined ? this.pieces.at(index).value : {};
    const ref = this.dialog.open(AddPieceDialogComponent, {
      width: '400px',
      maxHeight: '80vh',
      data: initial,
    });
    ref.afterClosed().subscribe((res: PieceData | undefined) => {
      if (res) {
        if (index !== undefined) {
          this.pieces.at(index).patchValue(res);
        } else {
          this.pieces.push(
            this.fb.group({
              piece: [res.piece, Validators.required],
              name: [res.name, Validators.required],
              quantity: [res.quantity],
              hours: [res.hours || 0],
              engineer: [res.engineer || ''],
            })
          );
        }
        this.cdr.detectChanges();
      }
    });
  }

  removePiece(index: number) {
    this.pieces.removeAt(index);
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    // Verificação TBO
    const horasOperacao = this.form.controls['horas_operacao'].value;
    const tbo = this.form.controls['hours_tbo'].value;
    if (horasOperacao > tbo) {
      const hasAttachments = this.attachedFiles && this.attachedFiles.length > 0;
      const mensagem = this.translate.instant(hasAttachments ? 'orderList.tboWarning' : 'orderList.tboWarningAttachment', { horas: horasOperacao, tbo });
      const ref = this.dialog.open(ConfirmTboDialogComponent, {
        width: '400px',
        data: {
          message: mensagem,
          highlight: !hasAttachments,
        }
      });
      ref.afterClosed().subscribe(result => {
        if (result === true) {
          if (!hasAttachments) {
            this.activeTabIndex = 2; // index da aba de anexos
            this.cdr.detectChanges();
            setTimeout(() => {
              this.cdr.detectChanges();
            }, 0);
            this.toast.error('orderList.tboAttachmentRequired');
            return;
          }
          this._submitOs();
        }
      });
      return;
    }
    this._submitOs();
  }

  /**
   * Converte Date para string no formato YYYY-MM-DD (formato esperado pelo backend)
   */
  private formatDateForBackend(date: Date | string | null | undefined): string | null {
    if (!date) return null;
    
    try {
      const dateObj = typeof date === 'string' ? new Date(date) : date;
      if (isNaN(dateObj.getTime())) {
        return null;
      }
      
      const year = dateObj.getFullYear();
      const month = String(dateObj.getMonth() + 1).padStart(2, '0');
      const day = String(dateObj.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    } catch (error) {
      console.error('Erro ao formatar data para backend:', error);
      return null;
    }
  }

  /**
   * Realiza a submissão da OS (cadastrar ou atualizar), incluindo upload de anexos
   */
  private _submitOs() {
    const serviceMethod = this.id
      ? this.cabecalhoOrdemService.atualizar
      : this.cabecalhoOrdemService.cadastrar;

    const selectedEngine = this.engines.find(e => e.id === this.form.controls['engine'].value);
    const clienteCpf = selectedEngine?.cliente_cpf ?? '';
    const statusValue = this.form.controls['status'].value;
    const isConcluida = statusValue === 2;
    
    // Determinar data_fechamento baseado no status
    // Backend vai setar automaticamente se status = CONCLUIDA, mas podemos enviar também
    // Se status não é CONCLUIDA, não enviar data_fechamento (ou enviar null) - backend vai limpar
    let dataFechamento: Date | string | null = null;
    if (isConcluida) {
      // Se status é CONCLUIDA
      if (this.originalData?.data_fechamento) {
        // Se já existe data_fechamento, manter (backend vai preservar se não for null/vazio)
        dataFechamento = this.originalData.data_fechamento;
      }
      // Se não existe, deixar null - backend vai setar automaticamente com data atual
    }
    // Se status não é CONCLUIDA, dataFechamento fica null (backend vai limpar)

    // Converter data_abertura para string YYYY-MM-DD
    const dataAberturaDate = new Date(this.form.controls['date'].value);
    const dataAberturaStr = this.formatDateForBackend(dataAberturaDate);
    
    // Converter data_fechamento para string YYYY-MM-DD se existir
    const dataFechamentoStr = dataFechamento ? this.formatDateForBackend(dataFechamento) : null;

    const os: CabecalhoOrdem = {
      id: this.id ?? undefined,
      status: statusValue,
      data_abertura: dataAberturaStr || '',
      data_fechamento: dataFechamentoStr,
      motor: this.form.controls['engine'].value?.toString(),
      cliente: clienteCpf,
      descricao: this.form.controls['description'].value,
      supervisor: !this.id
        ? this.auth.userId()?.toString() ?? ''
        : this.originalData?.supervisor ?? '',
      valor_hora: this.form.controls['valor_hora'].value || 0,
      linhas: this.form.controls['pieces'].value?.map((p: any) => ({
        peca: p.piece,
        peca_nome: p.name,
        quantidade: [p.quantity],
        tempo_gasto: p.hours || 0,
        engenheiro: !p.engineer
          ? this.auth.isEngenheiro()
            ? this.auth.userId()?.toString() || undefined
            : undefined
          : p.engineer,
        status: 0,
      })),
      tempo_usado: this.form.controls['hours'].value || 0,
      tempo_estimado: this.form.controls['horas_operacao'].value || 0,
      tipo: this.form.controls['type'].value,
      horas_operacao_motor: this.form.controls['horas_operacao'].value || 0,
    };

    serviceMethod.call(this.cabecalhoOrdemService, os).subscribe({
      next: (response) => {
        try {
          // Extrair o ID da ordem se estiver sendo criada
          const orderId = this.id ?? this.extractOrderId(response);
          console.log(`[ORDEM-SERVICE] ID da ordem: ${orderId}`);

          // Verificar se temos um ID válido
          if (!orderId) {
            console.warn('[ORDEM-SERVICE] Não foi possível obter um ID válido para a ordem');
            this.toast.success('success.generic');
            this.dialogRef.close(true);
            return;
          }

          // Verificar se existem arquivos para fazer upload
          if (!this.attachedFiles || this.attachedFiles.length === 0) {
            console.log('[ORDEM-ANEXOS] Nenhum arquivo para upload. Operação concluída.');
            this.toast.success('success.generic');
            this.dialogRef.close(true);
            return;
          }

          console.log(`[ORDEM-ANEXOS] Processando ${this.attachedFiles.length} anexos para OS #${orderId}`);

          // Verificar quais arquivos precisam ser enviados:
          // - Arquivos carregados da API teriam tamanho 0, são apenas representações
          // - Arquivos com a propriedade anexoName são anexos existentes e não precisam ser enviados
          const arquivosParaUpload = this.attachedFiles.filter(file => {
            const deveEnviar = file && file.size > 0 && !(file as any).anexoName;
            if (!deveEnviar) {
              console.log(`[ORDEM-ANEXOS] Ignorando arquivo: ${file?.name || 'indefinido'} (representação de anexo existente)`);
            }
            return deveEnviar;
          });

          if (arquivosParaUpload.length === 0) {
            console.log('[ORDEM-ANEXOS] Nenhum arquivo novo para upload. Operação concluída.');
            this.toast.success('success.generic');
            this.dialogRef.close(true);
            return;
          }

          console.log(`[ORDEM-ANEXOS] Iniciando upload de ${arquivosParaUpload.length} novos anexos`);

          // Criar um array para armazenar todas as operações de upload
          const uploadPromises: Promise<void>[] = [];

          // Para cada arquivo, criar uma promessa de upload
          for (const file of arquivosParaUpload) {
            if (!file) continue; // Pular undefined/null

            const uploadPromise = new Promise<void>((resolve, reject) => {
              try {
                console.log(`[ORDEM-ANEXOS] Enviando arquivo: ${file.name} (${file.size} bytes)`);
                const uploadOperation = this.cabecalhoOrdemService.uploadAnexo(orderId, file);

                // Monitorar o progresso do upload
                uploadOperation.progress$.subscribe({
                  next: progress => console.log(`[ORDEM-ANEXOS] Progresso (${file.name}): ${progress}%`),
                  error: err => console.warn(`[ORDEM-ANEXOS] Erro ao monitorar progresso (${file.name}):`, err)
                });

                // Processar o resultado do upload
                uploadOperation.response$.subscribe({
                  next: (result) => {
                    console.log(`[ORDEM-ANEXOS] Upload concluído: ${file.name}`, result);
                    resolve();
                  },
                  error: (error) => {
                    console.error(`[ORDEM-ANEXOS] Erro ao fazer upload do arquivo ${file.name}:`, error);
                    reject(error);
                  }
                });
              } catch (error) {
                console.error(`[ORDEM-ANEXOS] Erro ao iniciar upload para ${file.name}:`, error);
                reject(error);
              }
            });

            uploadPromises.push(uploadPromise);
          }

          // Aguardar todos os uploads serem concluídos
          Promise.all(uploadPromises)
            .then(() => {
              console.log('[ORDEM-ANEXOS] Todos os arquivos foram enviados com sucesso');
              this.toast.success('success.generic');
              this.dialogRef.close(true);
            })
            .catch((error) => {
              console.error('[ORDEM-ANEXOS] Ocorreram erros ao enviar alguns arquivos:', error);
              this.toast.warning('warning.partialUpload');
              this.dialogRef.close(true);
            });
        } catch (error) {
          console.error('[ORDEM-SERVICE] Erro ao processar a resposta ou enviar anexos:', error);
          this.toast.success('success.generic'); // A ordem foi criada, então mostramos sucesso
          this.dialogRef.close(true);
        }
      },
      error: (err: { error: any }) => {
        console.error('Erro ao criar/atualizar OS:', err);
        this.toast.error('error.generic');
      },
    });
  }

  get totalPieceHours(): number {
    return this.pieces?.controls?.reduce(
      (acc: number, grp: any) => acc + (grp.get('hours')?.value || 0),
      0
    );
  }

  get isToDisable() {
    return !(this.role !== UserRole.AUDITOR);
  }

  /**
   * Trata a solicitação de download de arquivo
   * @param event Evento com orderId e fileName
   */
  /**
   * Manipula a solicitação de download de arquivo
   * @param event Evento de download com arquivo e índice
   */
  handleFileDownload(event: any): void {
    console.log('[ORDEM-DOWNLOAD] Solicitação de download recebida:', event);

    if (!this.id) {
      console.error('[ORDEM-DOWNLOAD] Não é possível baixar arquivo sem ID de ordem');
      return;
    }

    const file = event.file;
    const fileName = file.name;

    // Verificar se temos o nome do anexo armazenado (quando é um anexo existente)
    const nomeArquivo = (file as any).anexoName || fileName;

    try {
      // Garantir que temos um ID válido
      if (!this.id) {
        throw new Error('ID da ordem de serviço não disponível');
      }

      console.log(`[ORDEM-DOWNLOAD] Iniciando download direto: OS #${this.id}, anexo: ${nomeArquivo}`);

      // Usar o método de download direto que evita problemas de parsing JSON
      this.cabecalhoOrdemService.downloadAnexoDireto(this.id, nomeArquivo, fileName);
    } catch (downloadError) {
      console.error('[ORDEM-DOWNLOAD] Erro no download direto:', downloadError);

      // Fallback para o método antigo caso o download direto falhe
      console.log('[ORDEM-DOWNLOAD] Tentando método alternativo via URL...');
      this.downloadViaUrl(nomeArquivo, fileName);
    }
  }

  /**
   * Método alternativo de download via URL (usado como fallback)
   */
  private downloadViaUrl(nomeArquivo: string, fileName: string): void {
    // Verificar novamente se o ID da ordem é válido
    if (!this.id) {
      console.error('[ORDEM-DOWNLOAD] Não é possível baixar arquivo sem ID de ordem');
      this.toast.error('error.download');
      return;
    }

    this.cabecalhoOrdemService.getAnexoUrl(this.id, nomeArquivo).subscribe({
      next: (response) => {
        if (response && response.fileUrl) {
          console.log(`[ORDEM-DOWNLOAD] URL obtida para download: ${response.fileUrl}`);
          this.cabecalhoOrdemService.downloadFile(response.fileUrl, fileName);
        } else if (response && (response as any).downloadUrl) {
          // Compatibilidade com diferentes formatos de resposta
          console.log(`[ORDEM-DOWNLOAD] URL obtida (formato alternativo): ${(response as any).downloadUrl}`);
          this.cabecalhoOrdemService.downloadFile((response as any).downloadUrl, fileName);
        } else {
          console.error('[ORDEM-DOWNLOAD] Resposta não contém URL válida:', response);
          this.toast.error('error.download');
        }
      },
      error: (erro) => {
        console.error('[ORDEM-DOWNLOAD] Erro ao obter URL para download:', erro);
        this.toast.error('error.download');
      }
    });
  }

  /**
   * Carrega os anexos existentes de uma ordem de serviço
   * @param orderId ID da ordem de serviço
   */
  private carregarAnexosExistentes(orderId: number): void {
    console.log(`[ORDEM-ANEXOS] Carregando anexos existentes para OS #${orderId}`);

    // Verificar se o usuário tem permissão para visualizar anexos
    if (this.role === UserRole.ENGENHEIRO || this.role === UserRole.ADMIN ||
      this.role === UserRole.SUPERVISOR || this.role === UserRole.AUDITOR) {

      this.cabecalhoOrdemService.listarAnexos(orderId).subscribe({
        next: (anexos) => {
          console.log(`[ORDEM-ANEXOS] ${anexos.length} anexos encontrados:`, anexos);

          if (anexos && anexos.length > 0) {
            try {
              // Processar os anexos recebidos (que agora são objetos com nome e url)
              this.attachedFiles = anexos.map(anexo => {
                // Verificar se nome é uma string válida
                const nome = typeof anexo.nome === 'string'
                  ? anexo.nome
                  : String(anexo.nome || 'arquivo_sem_nome');

                // Determinar tipo com base na extensão
                const extensao = (nome.split('.').pop() || '').toLowerCase();
                let tipo = 'application/octet-stream';

                if (extensao === 'pdf') tipo = 'application/pdf';
                else if (['doc', 'docx'].includes(extensao)) tipo = 'application/msword';
                else if (['xls', 'xlsx'].includes(extensao)) tipo = 'application/vnd.ms-excel';

                // Criar arquivo vazio para representar o anexo existente
                const file = new File([new Blob([''], { type: tipo })], nome, { type: tipo });

                // Armazenamos apenas o nome do arquivo, vamos obter a URL sob demanda
                // para evitar problemas com acesso público ao storage
                (file as any).anexoName = nome;

                return file;
              });

              // Exibir informações para depuração
              this.attachedFiles.forEach((file, index) => {
                console.log(`[ORDEM-ANEXOS] Arquivo #${index}:`, file.name, `(${file.size} bytes)`);
              });

              console.log(`[ORDEM-ANEXOS] ${this.attachedFiles.length} arquivos processados para exibição (incluindo anexos existentes)`);
            } catch (erro) {
              console.error('[ORDEM-ANEXOS] Erro ao processar anexos:', erro);
              this.attachedFiles = [];
            }
          } else {
            console.log('[ORDEM-ANEXOS] Nenhum anexo encontrado');
            this.attachedFiles = [];
          }
        },
        error: (erro) => {
          console.error('[ORDEM-ANEXOS] Erro ao buscar anexos:', erro);
          this.attachedFiles = [];
        }
      });
    }
  }

  /**
   * Extrai o ID da ordem de serviço a partir da resposta do servidor
   * @param response Resposta do servidor (texto)
   * @returns ID da ordem de serviço ou undefined se não conseguir extrair
   */
  private extractOrderId(response: any): number | undefined {
    if (!response) return undefined;

    try {
      // Se a resposta já for um número, retornar diretamente
      if (typeof response === 'number') return response;

      // Tentar converter para número se for string numérica
      if (typeof response === 'string') {
        const parsedId = parseInt(response, 10);
        if (!isNaN(parsedId)) return parsedId;

        // Verificar se contém um ID na mensagem (ex: "Ordem #123 criada com sucesso")
        const match = response.match(/(\d+)/);
        if (match && match[1]) {
          const extractedId = parseInt(match[1], 10);
          if (!isNaN(extractedId)) return extractedId;
        }
      }

      // Se a resposta for um objeto, verificar se tem uma propriedade id
      if (typeof response === 'object' && response !== null) {
        if ('id' in response && typeof response.id === 'number') {
          return response.id;
        }
      }

      console.warn('[ORDEM-SERVICE] Não foi possível extrair o ID da resposta:', response);
      return undefined;
    } catch (error) {
      console.error('[ORDEM-SERVICE] Erro ao extrair ID da resposta:', error);
      return undefined;
    }
  }

  formatDate(date: Date | string | null | undefined): string {
    return this.dateFormatter.formatDate(date);
  }

  formatCurrency(value: number | string | null | undefined): string {
    return this.currencyFormatter.formatCurrency(value);
  }

  getCurrencySymbol(): string {
    return this.currencyFormatter.getSymbol();
  }
}
