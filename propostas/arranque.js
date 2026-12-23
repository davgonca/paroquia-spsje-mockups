/* Arranque leve partilhado pelas 4 propostas públicas (lê data-proposta-* do body). */
import { iniciarSitePublico } from '../shared/site-publico.js';

const { propostaId = '', propostaNome = '' } = document.body.dataset;
iniciarSitePublico({ propostaId, propostaNome });
