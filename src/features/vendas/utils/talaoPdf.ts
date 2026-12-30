import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import i18n, { idiomaActivo } from '@/i18n';
import { formatDataHoraMaputo, formatMoeda } from '@/shared/utils';
import type { Talao } from './talao';

const MARGEM = 14;
const FUNDO_DA_PAGINA = 280;

/** O talão em PDF: o que se partilha depois da venda e o que se descarrega do histórico. */
export function talaoEmPdf(talao: Talao): jsPDF {
  // As letras do jsPDF não têm caracteres chineses: em mandarim, o PDF sai em português.
  const lingua = idiomaActivo() === 'zh' ? 'pt' : idiomaActivo();
  const t = i18n.getFixedT(lingua, 'pos');

  const doc = new jsPDF();
  const largura = doc.internal.pageSize.getWidth() - 2 * MARGEM;
  let y = 20;

  /** Escreve um texto e desce; parte as linhas compridas e muda de página no fim da folha. */
  const escrever = (texto: string, tamanho = 10, negrito = false) => {
    doc.setFontSize(tamanho);
    doc.setFont('helvetica', negrito ? 'bold' : 'normal');
    const altura = tamanho * 0.5;
    for (const linha of doc.splitTextToSize(texto, largura) as string[]) {
      if (y > FUNDO_DA_PAGINA) {
        doc.addPage();
        y = 20;
      }
      doc.text(linha, MARGEM, y);
      y += altura;
    }
  };

  const { emitente, cliente } = talao;
  if (emitente) {
    escrever(emitente.nome, 16, true);
    escrever(t('recibo.nuit', { nuit: emitente.nuit }));
    if (emitente.morada) escrever(emitente.morada);
    if (emitente.telefone) escrever(t('recibo.telefone', { telefone: emitente.telefone }));
    if (emitente.loja) {
      escrever(t('recibo.loja', { nome: emitente.loja.nome }));
      if (emitente.loja.morada) escrever(emitente.loja.morada);
    }
    y += 6;
  }

  escrever(t('recibo.titulo'), 14, true);
  escrever(t('recibo.pdf_fatura', { numero: talao.numero }));
  escrever(t('recibo.pdf_data', { data: formatDataHoraMaputo(talao.data) }));
  if (talao.operador) escrever(t('recibo.pdf_operador', { nome: talao.operador }));
  if (cliente) {
    escrever(t('recibo.cliente', { nome: cliente.nome }));
    if (cliente.nuit) escrever(t('recibo.cliente_nuit', { nuit: cliente.nuit }));
  }

  const comIva = talao.linhas.some((linha) => linha.taxaIva !== null);
  autoTable(doc, {
    startY: y + 2,
    head: [
      [
        t('recibo.pdf_col_descricao'),
        t('recibo.pdf_col_qtd'),
        t('recibo.pdf_col_preco'),
        ...(comIva ? [t('recibo.pdf_col_iva')] : []),
        t('recibo.pdf_col_subtotal'),
      ],
    ],
    body: talao.linhas.map((linha) => [
      linha.nome ?? t('recibo.nd'),
      String(linha.quantidade),
      formatMoeda(linha.precoUnitario),
      ...(comIva ? [`${linha.taxaIva ?? 0}%`] : []),
      formatMoeda(linha.subtotal),
    ]),
    styles: { fontSize: 10 },
    headStyles: { fillColor: [37, 99, 235] },
  });
  y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;

  escrever(t('recibo.pdf_subtotal', { valor: formatMoeda(talao.subtotal) }), 11);
  if (talao.descontos > 0) escrever(t('recibo.pdf_descontos', { valor: formatMoeda(talao.descontos) }), 11);
  if (talao.taxaEntrega > 0) escrever(t('recibo.pdf_entrega', { valor: formatMoeda(talao.taxaEntrega) }), 11);
  escrever(t('recibo.pdf_iva', { valor: formatMoeda(talao.iva) }), 11);
  y += 2;
  escrever(t('recibo.pdf_total', { valor: formatMoeda(talao.total) }), 14, true);
  y += 4;

  const metodos = talao.pagamentos.map((p) => p.metodo).join(', ');
  const entregue = talao.pagamentos.reduce((soma, p) => soma + p.valorPago, 0);
  escrever(t('recibo.pdf_metodo', { metodos: metodos || t('recibo.nd') }));
  escrever(t('recibo.pdf_entregue', { valor: formatMoeda(entregue) }));
  escrever(t('recibo.pdf_troco', { valor: formatMoeda(talao.troco) }));

  return doc;
}

/** O nome do ficheiro. A factura traz barras (`FT-2026/0001`), que não servem num nome. */
export const nomeDoPdf = (numero: string) => `Recibo_${numero.replace(/[\\/]/g, '-')}.pdf`;
