/* Leituras da Missa: só as referências, com um resumo e uma pergunta escritos para esta maquete (exemplos, a rever pelo pároco).
   O texto das leituras não está aqui porque tem direitos de autor: a ligação leva à página oficial do Secretariado Nacional de Liturgia. */

import { listar } from './horarios-texto.js';

const dia = (primeira, salmo, segunda, evangelho, resumo, pergunta = '') => ({ primeira, salmo, segunda, evangelho, resumo, pergunta });

export const LEITURAS = {
  '2026-12-23': dia('Ml 3, 1-4.23-24', 'Sl 24', '', 'Lc 1, 57-66', 'Nasce João Batista, o nosso padroeiro. Zacarias escreve o nome do filho numa tábua, e a voz volta-lhe para louvar a Deus.', 'O que é que Deus está a fazer nascer em mim, mesmo sem eu dar conta?'),
  '2026-12-24': dia('2 Sm 7, 1-5.8b-12.14a.16', 'Sl 88', '', 'Lc 1, 67-79', 'Zacarias canta: Deus não se esqueceu do seu povo. Vem aí um sol que nasce do alto para iluminar quem está às escuras.', 'A quem posso levar hoje um pouco de luz?'),
  '2026-12-25': dia('Is 52, 7-10', 'Sl 97', 'Heb 1, 1-6', 'Jo 1, 1-18', 'A Palavra fez-se carne e veio morar connosco. É o Evangelho da Missa do dia. Na Missa da noite lê-se Lc 2, 1-14: os pastores e a manjedoura.', 'Que lugar preparei para Jesus à minha mesa?'),
  '2026-12-26': dia('At 6, 8-10; 7, 54-59', 'Sl 30', '', 'Mt 10, 17-22', 'Jesus não esconde que segui-Lo custa. Promete que, na hora difícil, o Espírito nos dá as palavras.', 'A quem me custa perdoar?'),
  '2026-12-27': dia('Sir 3, 2-6.12-14 (ou Gn 15, 1-6; 21, 1-3)', 'Sl 127 (ou Sl 104)', 'Cl 3, 12-21 (ou Heb 11, 8.11-12.17-19)', 'Lc 2, 22-40', 'Maria e José levam o Menino ao Templo. Dois velhos, Simeão e Ana, reconhecem n’Ele a luz por que esperaram a vida inteira.', 'Que avô, avó ou vizinho posso visitar esta semana?'),
  '2026-12-28': dia('1 Jo 1, 5–2, 2', 'Sl 123', '', 'Mt 2, 13-18', 'José levanta-se de noite e foge com o Menino e a Mãe para o Egito. Jesus também foi refugiado.', 'Que criança precisa que eu a proteja?'),
  '2026-12-29': dia('1 Jo 2, 3-11', 'Sl 95', '', 'Lc 2, 22-35', 'Simeão pega no Menino ao colo e já pode partir em paz: os seus olhos viram a salvação.', 'O que me dá paz ao fim do dia?'),
  '2026-12-30': dia('1 Jo 2, 12-17', 'Sl 95', '', 'Lc 2, 36-40', 'Ana, viúva e já muito velha, não sai do Templo. Quando vê Jesus, fala d’Ele a toda a gente.', 'A quem falei de Deus este ano?'),
  '2026-12-31': dia('1 Jo 2, 18-21', 'Sl 95', '', 'Jo 1, 1-18', 'No último dia do ano voltamos ao princípio: no princípio era a Palavra, e a luz brilha nas trevas.', 'Por que coisa deste ano quero dizer obrigado?'),
  '2027-01-01': dia('Nm 6, 22-27', 'Sl 66', 'Gl 4, 4-7', 'Lc 2, 16-21', 'Os pastores contam o que viram. Maria guarda tudo no coração e medita.', 'Que paz posso construir este ano, a começar em casa?'),
  '2027-01-02': dia('1 Jo 2, 22-28', 'Sl 97', '', 'Jo 1, 19-28', 'Perguntam a João Batista quem ele é. Responde: sou só uma voz. No meio de vós está Alguém que não conheceis.', 'Onde é que Jesus está perto de mim e eu ainda não reparei?'),
  '2027-01-03': dia('Is 60, 1-6', 'Sl 71', 'Ef 3, 2-3a.5-6', 'Mt 2, 1-12', 'Os Magos seguem uma estrela até Belém, ajoelham-se diante do Menino e voltam para casa por outro caminho.', 'Que presente trago a Jesus?'),
  '2027-01-04': dia('1 Jo 3, 22–4, 6', 'Sl 2', '', 'Mt 4, 12-17.23-25', 'Jesus vai viver para junto do mar, em Cafarnaum, e começa a anunciar: o Reino está perto.', 'Que passo pequeno posso dar para mudar de vida?'),
  '2027-01-05': dia('1 Jo 4, 7-10', 'Sl 71', '', 'Mc 6, 34-44', 'Cinco pães e dois peixes chegam para uma multidão, porque alguém os pôs nas mãos de Jesus.', 'O pouco que tenho, com quem o posso partilhar?'),
  '2027-01-06': dia('1 Jo 4, 11-18', 'Sl 71', '', 'Mc 6, 45-52', 'De noite, com vento contrário, Jesus vem ao encontro da barca: «Tende confiança. Sou Eu».', 'De que tenho medo?'),
  '2027-01-07': dia('1 Jo 4, 19–5, 4', 'Sl 71', '', 'Lc 4, 14-22a', 'Na sinagoga da sua terra, Jesus lê Isaías e diz que aquela boa nova aos pobres se cumpre hoje.', 'A quem posso dar hoje uma boa notícia?'),
  '2027-01-08': dia('1 Jo 5, 5-13', 'Sl 147', '', 'Lc 5, 12-16', 'Um leproso pede e Jesus toca-lhe, quando ninguém lhe tocava. Depois retira-se para rezar.', 'De quem é que toda a gente se afasta?'),
  '2027-01-09': dia('1 Jo 5, 14-21', 'Sl 149', '', 'Jo 3, 22-30', 'João Batista alegra-se por ficar para trás: Ele deve crescer, e eu diminuir.', 'Sei alegrar-me com o bem dos outros?'),
  '2027-01-10': dia('Is 42, 1-4.6-7', 'Sl 28', 'At 10, 34-38', 'Mc 1, 7-11', 'João batiza Jesus no Jordão. O céu abre-se e ouve-se a voz do Pai: «Tu és o meu Filho muito amado».', 'Sei em que dia fui batizado?'),
  '2027-01-11': dia('Heb 1, 1-6', 'Sl 96', '', 'Mc 1, 14-20', 'Jesus passa junto ao mar e chama Simão Pedro e André, que deixam as redes e O seguem.', 'Que redes me prendem?'),
  '2027-01-12': dia('Heb 2, 5-12', 'Sl 8', '', 'Mc 1, 21-28', 'Jesus ensina com autoridade: a sua palavra liberta e não oprime.', 'As minhas palavras libertam quem me ouve?'),
  '2027-01-13': dia('Heb 2, 14-18', 'Sl 104', '', 'Mc 1, 29-39', 'Jesus cura a sogra de Pedro, atende toda a cidade e, ainda de madrugada, levanta-se para rezar.', 'A que horas do dia encontro silêncio?'),
  '2027-01-14': dia('Heb 3, 7-14', 'Sl 94', '', 'Mc 1, 40-45', '«Se quiseres, podes curar-me.» Jesus compadece-se, estende a mão e diz: quero.', 'Que ferida quero mostrar a Jesus?'),
  '2027-01-15': dia('Heb 4, 1-5.11', 'Sl 77', '', 'Mc 2, 1-12', 'Quatro amigos abrem o telhado para fazer chegar um paralítico a Jesus.', 'Quem precisa que eu o leve?'),
  '2027-01-16': dia('Heb 4, 12-16', 'Sl 18', '', 'Mc 2, 13-17', 'Jesus chama Levi, o cobrador de impostos, e senta-se à mesa com quem ninguém convidava.', 'Quem falta à minha mesa?'),
  '2027-01-17': dia('1 Sm 3, 3b-10.19', 'Sl 39', '1 Cor 6, 13c-15a.17-20', 'Jo 1, 35-42', '«Vinde ver.» Dois discípulos passam o dia com Jesus, e André vai logo buscar o irmão, Simão Pedro.', 'Quem é que me trouxe até Jesus?'),
  '2027-01-18': dia('Heb 5, 1-10', 'Sl 109', '', 'Mc 2, 18-22', 'Vinho novo pede odres novos: não se vive o Evangelho com hábitos velhos.', 'Que hábito está na hora de mudar?'),
  '2027-01-19': dia('Heb 6, 10-20', 'Sl 110', '', 'Mc 2, 23-28', 'O sábado foi feito para o homem. O descanso é um presente de Deus, não um peso.', 'Consigo parar ao domingo?'),
  '2027-01-20': dia('Heb 7, 1-3.15-17', 'Sl 109', '', 'Mc 3, 1-6', 'Jesus cura a mão de um homem ao sábado, triste com a dureza dos que só vigiavam.', 'Reparo mais nas regras ou nas pessoas?'),
  '2027-01-21': dia('Heb 7, 25–8, 6', 'Sl 39', '', 'Mc 3, 7-12', 'É tanta a gente que Jesus pede uma barca para falar à multidão a partir do mar.', 'O que procuro quando procuro Jesus?'),
  '2027-01-22': dia('Heb 8, 6-13', 'Sl 84', '', 'Mc 3, 13-19', 'Jesus sobe ao monte e escolhe os Doze, para estarem com Ele e para os enviar. Na Missa de São Vicente podem ler-se outras leituras, próprias do santo.', 'Para que é que Jesus me chama?'),
  '2027-01-23': dia('Heb 9, 2-3.11-14', 'Sl 46', '', 'Mc 3, 20-21', 'Jesus nem tem tempo para comer, e há quem diga que está fora de Si.', 'Já me acharam estranho por fazer o bem?'),
  '2027-01-24': dia('Jn 3, 1-5.10', 'Sl 24', '1 Cor 7, 29-31', 'Mc 1, 14-20', 'À beira-mar, Jesus chama Simão e André: «Farei de vós pescadores de homens». É o Domingo da Palavra de Deus.', 'O que me faz levantar e seguir?'),
  '2027-01-25': dia('At 22, 3-16', 'Sl 116', '', 'Mc 16, 15-18', '«Ide por todo o mundo.» Paulo, que perseguia os cristãos, torna-se o maior dos missionários.', 'Acredito que as pessoas podem mudar?'),
  '2027-01-26': dia('2 Tm 1, 1-8', 'Sl 95', '', 'Mc 3, 31-35', 'Quem faz a vontade de Deus é para Jesus irmão, irmã e mãe.', 'Sinto a paróquia como família?'),
  '2027-01-27': dia('Heb 10, 11-18', 'Sl 109', '', 'Mc 4, 1-20', 'O semeador lança a semente por toda a parte, mesmo onde parece não valer a pena.', 'Que terra sou eu hoje?'),
  '2027-01-28': dia('Heb 10, 19-25', 'Sl 23', '', 'Mc 4, 21-25', 'Ninguém acende uma candeia para a pôr debaixo da cama.', 'Que dom ando a esconder?'),
  '2027-01-29': dia('Heb 10, 32-39', 'Sl 36', '', 'Mc 4, 26-34', 'A semente cresce de noite, sem o lavrador saber como. O grão de mostarda faz-se árvore.', 'Sei esperar?'),
  '2027-01-30': dia('Heb 11, 1-2.8-19', 'Lc 1, 69-75', '', 'Mc 4, 35-41', 'No meio da tempestade, Jesus dorme na barca. Acordam-No, e faz-se grande bonança.', 'Que tempestade entrego hoje a Jesus?'),
  '2027-01-31': dia('Dt 18, 15-20', 'Sl 94', '1 Cor 7, 32-35', 'Mc 1, 21-28', 'Na sinagoga de Cafarnaum todos se admiram: a palavra de Jesus faz o que diz.', 'Faço aquilo que digo?'),
  '2027-02-01': dia('Heb 11, 32-40', 'Sl 30', '', 'Mc 5, 1-20', 'Um homem vivia entre os túmulos, preso e sozinho. Jesus liberta-o e manda-o para casa contar o bem que recebeu.', 'Quem vive sozinho perto de mim?'),
  '2027-02-02': dia('Ml 3, 1-4', 'Sl 23', 'Heb 2, 14-18', 'Lc 2, 22-40', 'Jesus, luz das nações, entra no Templo ao colo de Maria e José.', 'Que luz levo eu para dentro de casa?'),
  '2027-02-03': dia('Heb 12, 4-7.11-15', 'Sl 102', '', 'Mc 6, 1-6', 'Na sua terra, quase ninguém acredita em Jesus: conheciam-No desde pequeno e não esperavam nada de novo.', 'De quem é que já não espero nada de bom?'),
  '2027-02-04': dia('Heb 12, 18-19.21-24', 'Sl 47', '', 'Mc 6, 7-13', 'Jesus envia os Doze dois a dois, só com um bastão. Quem leva pouca bagagem chega mais longe.', 'O que levo a mais na minha bagagem?'),
  '2027-02-05': dia('Heb 13, 1-8', 'Sl 26', '', 'Mc 6, 14-29', 'João Batista, o nosso padroeiro, morre por ter dito a verdade a um rei.', 'Digo a verdade, mesmo quando me custa?'),
  '2027-02-06': dia('Heb 13, 15-17.20-21', 'Sl 22', '', 'Mc 6, 30-34', 'Os discípulos voltam cansados e Jesus convida-os a descansar. Mas a multidão chega primeiro, e Ele enche-Se de compaixão.', 'Quando foi a última vez que descansei a sério?'),
  '2027-02-07': dia('Jb 7, 1-4.6-7', 'Sl 146', '1 Cor 9, 16-19.22-23', 'Mc 1, 29-39', 'Jesus cura, serve e reza de madrugada. Depois segue caminho para outras terras.', 'Que doente posso visitar, ou a quem posso telefonar?'),
  '2027-02-08': dia('Gn 1, 1-19', 'Sl 103', '', 'Mc 6, 53-56', 'Por onde Jesus passa, levam-Lhe os doentes. Basta-lhes tocar na orla do seu manto.', 'Que beleza da criação quero agradecer hoje?'),
  '2027-02-09': dia('Gn 1, 20–2, 4a', 'Sl 8', '', 'Mc 7, 1-13', 'Mãos lavadas e coração longe: Jesus pede que as tradições não sirvam de desculpa para esquecer o pai e a mãe.', 'Como posso cuidar melhor dos meus pais ou dos mais velhos?'),
  '2027-02-10': dia('Jl 2, 12-18', 'Sl 50', '2 Cor 5, 20–6, 2', 'Mt 6, 1-6.16-18', 'Esmola, oração e jejum, sem dar nas vistas: o Pai vê o que está escondido.', 'O que quero mudar nestes quarenta dias?'),
  '2027-02-11': dia('Dt 30, 15-20', 'Sl 1', '', 'Lc 9, 22-25', 'Seguir Jesus é pegar na cruz de cada dia. Quem guarda a vida só para si acaba por perdê-la.', 'Que escolha de hoje me dá mais vida?'),
  '2027-02-12': dia('Is 58, 1-9a', 'Sl 50', '', 'Mt 9, 14-15', 'Perguntam a Jesus pelo jejum. Isaías já tinha respondido: o jejum que agrada a Deus é repartir o pão com quem tem fome.', 'De que posso prescindir para dar a alguém?'),
  '2027-02-13': dia('Is 58, 9b-14', 'Sl 85', '', 'Lc 5, 27-32', 'Levi deixa a banca dos impostos e dá uma grande festa. Jesus veio para quem precisa de médico.', 'Em que preciso que Jesus me cure?'),
  '2027-02-14': dia('Gn 9, 8-15', 'Sl 24', '1 Pe 3, 18-22', 'Mc 1, 12-15', 'Quarenta dias no deserto. Jesus é tentado e sai de lá a anunciar o Reino.', 'Que tentação me volta sempre?'),
  '2027-02-15': dia('Lv 19, 1-2.11-18', 'Sl 18', '', 'Mt 25, 31-46', 'No fim, a pergunta será simples: dei de comer, visitei, acolhi? O que se faz aos mais pequenos faz-se a Jesus.', 'Em quem encontrei Jesus esta semana?'),
  '2027-02-16': dia('Is 55, 10-11', 'Sl 33', '', 'Mt 6, 7-15', 'Jesus ensina o Pai-nosso: poucas palavras, ditas com confiança, e o perdão pelo meio.', 'Que frase do Pai-nosso me custa mais rezar?'),
  '2027-02-17': dia('Jn 3, 1-10', 'Sl 50', '', 'Lc 11, 29-32', 'Nínive inteira mudou de vida por causa de Jonas. E aqui está Alguém maior do que Jonas.', 'De que sinal estou à espera para mudar?'),
  '2027-02-18': dia('Est 4, 17n.p-r.aa-bb.gg-hh', 'Sl 137', '', 'Mt 7, 7-12', 'Pedir, procurar, bater à porta: o Pai sabe dar coisas boas aos seus filhos.', 'O que peço hoje a Deus, e para quem?'),
  '2027-02-19': dia('Ez 18, 21-28', 'Sl 129', '', 'Mt 5, 20-26', 'Antes de levar a oferta ao altar, é preciso ir fazer as pazes com o irmão.', 'Com quem preciso de fazer as pazes?'),
  '2027-02-20': dia('Dt 26, 16-19', 'Sl 118', '', 'Mt 5, 43-48', 'Amar quem nos ama é fácil. Jesus pede mais: rezar também por quem nos faz mal.', 'Por que pessoa difícil vou rezar hoje?'),
  '2027-02-21': dia('Gn 22, 1-2.9a.10-13.15-18', 'Sl 115', 'Rm 8, 31b-34', 'Mc 9, 2-10', 'No alto do monte, Jesus aparece cheio de luz: uma pausa para ganhar coragem.', 'Onde é que vou buscar coragem?'),
  '2027-02-22': dia('1 Pe 5, 1-4', 'Sl 22', '', 'Mt 16, 13-19', 'Jesus quer saber o que dizem d’Ele, e Pedro, o nosso padroeiro, responde por todos. Sobre essa fé se constrói a Igreja.', 'Quem é Jesus para mim?'),
  '2027-02-23': dia('Is 1, 10.16-20', 'Sl 49', '', 'Mt 23, 1-12', 'Há quem diga e não faça, e goste dos primeiros lugares. Para Jesus, o maior é o que serve.', 'Que serviço faço sem ninguém ver?'),
  '2027-02-24': dia('Jr 18, 18-20', 'Sl 30', '', 'Mt 20, 17-28', 'A mãe de Tiago e João pede lugares de honra para os filhos. Jesus fala-lhes de um cálice e de servir.', 'O que peço a Deus para os mais novos?'),
  '2027-02-25': dia('Jr 17, 5-10', 'Sl 1', '', 'Lc 16, 19-31', 'Lázaro está à porta, coberto de chagas, e o rico nem o vê. O mal dele foi não reparar.', 'Quem está à minha porta e eu não vejo?'),
  '2027-02-26': dia('Gn 37, 3-4.12-13a.17b-28', 'Sl 104', '', 'Mt 21, 33-43.45-46', 'Os vinhateiros querem ficar com a vinha e matam o filho do dono. A pedra rejeitada torna-se a pedra principal.', 'O que trato como meu e afinal me foi confiado?'),
  '2027-02-27': dia('Mq 7, 14-15.18-20', 'Sl 102', '', 'Lc 15, 1-3.11-32', 'O filho volta de mãos vazias. O pai vê-o ao longe, corre e faz uma festa.', 'Sou mais como o filho que volta ou como o irmão que fica à porta?'),
  '2027-02-28': dia('Ex 20, 1-17', 'Sl 18', '1 Cor 1, 22-25', 'Jo 2, 13-25', 'Jesus expulsa os vendedores. A casa do Pai não é um mercado.', 'O que está a mais no meu coração?'),
  '2027-03-01': dia('2 Rs 5, 1-15a', 'Sl 41', '', 'Lc 4, 24-30', 'Nenhum profeta é bem recebido na sua terra. Jesus recorda Naamã, o estrangeiro que Deus curou.', 'Aceito que Deus me fale por alguém de fora?'),
  '2027-03-02': dia('Dn 3, 25.34-43', 'Sl 24', '', 'Mt 18, 21-35', 'Quantas vezes devo perdoar? Pedro propõe sete. Jesus responde com um número sem fim.', 'Que perdão ando a adiar?'),
  '2027-03-03': dia('Dt 4, 1.5-9', 'Sl 147', '', 'Mt 5, 17-19', 'Jesus não vem deitar fora a Lei: vem levá-la até ao fim, também nas coisas pequenas.', 'Que pequena coisa posso fazer hoje com mais amor?'),
  '2027-03-04': dia('Jr 7, 23-28', 'Sl 94', '', 'Lc 11, 14-23', 'Jesus devolve a voz a um homem mudo, e há quem desconfie. Quem não junta com Ele, dispersa.', 'As minhas palavras juntam ou separam?'),
  '2027-03-05': dia('Os 14, 2-10', 'Sl 80', '', 'Mc 12, 28b-34', 'O maior mandamento são dois: amar a Deus com tudo o que somos e ao próximo como a nós mesmos.', 'Quem é hoje o meu próximo?'),
  '2027-03-06': dia('Os 6, 1-6', 'Sl 50', '', 'Lc 18, 9-14', 'Dois homens rezam no Templo. Um faz a lista dos seus méritos. O outro só pede compaixão, e é esse que volta em paz.', 'Como rezo: a contar méritos ou a pedir ajuda?'),
  '2027-03-07': dia('2 Cr 36, 14-16.19-23', 'Sl 136', 'Ef 2, 4-10', 'Jo 3, 14-21', 'Deus amou tanto o mundo que entregou o seu Filho.', 'Acredito que Deus me ama como sou?'),
  '2027-03-08': dia('Is 65, 17-21', 'Sl 29', '', 'Jo 4, 43-54', 'Um pai pede pela vida do filho. Jesus diz-lhe que o filho vive, e ele põe-se a caminho antes de ver.', 'Por que filho ou filha rezo hoje?'),
  '2027-03-09': dia('Ez 47, 1-9.12', 'Sl 45', '', 'Jo 5, 1-3a.5-16', 'Há trinta e oito anos que aquele homem estava doente, sem ninguém que o ajudasse. Jesus pergunta-lhe se quer ser curado.', 'Quem está há muito tempo à espera de ajuda?'),
  '2027-03-10': dia('Is 49, 8-15', 'Sl 144', '', 'Jo 5, 17-30', 'O Pai trabalha sempre, e o Filho faz o que vê fazer ao Pai. Quem O escuta passa da morte à vida.', 'Que gesto bom aprendi com alguém da minha família?'),
  '2027-03-11': dia('Ex 32, 7-14', 'Sl 105', '', 'Jo 5, 31-47', 'João era uma lâmpada acesa. As obras de Jesus falam ainda mais alto.', 'O que dizem de mim as minhas obras?'),
  '2027-03-12': dia('Sb 2, 1a.12-22', 'Sl 33', '', 'Jo 7, 1-2.10.25-30', 'Procuram prender Jesus, mas ainda não chegou a sua hora. Julgam saber de onde Ele vem.', 'Julgo as pessoas antes de as conhecer?'),
  '2027-03-13': dia('Jr 11, 18-20', 'Sl 7', '', 'Jo 7, 40-53', 'Todos discutem quem é Jesus. Só Nicodemos pede que O ouçam antes de O condenarem.', 'Dou a todos a oportunidade de se explicarem?'),
  '2027-03-14': dia('Jr 31, 31-34', 'Sl 50', 'Heb 5, 7-9', 'Jo 12, 20-33', 'O grão de trigo, se morrer, dá muito fruto.', 'O que preciso de deixar para dar fruto?'),
  '2027-03-15': dia('Dn 13, 1-9.15-17.19-30.33-62', 'Sl 22', '', 'Jo 8, 1-11', 'Trazem uma mulher para a apedrejar. Jesus escreve no chão, e os acusadores vão-se embora, um a um.', 'Que pedra tenho ainda na mão?'),
  '2027-03-16': dia('Nm 21, 4-9', 'Sl 101', '', 'Jo 8, 21-30', 'Quando levantarem Jesus na cruz, saberão quem Ele é. Olhar para Ele dá vida.', 'Para onde olho quando estou em baixo?'),
  '2027-03-17': dia('Dn 3, 14-20.91-92.95', 'Dn 3, 52-56', '', 'Jo 8, 31-42', 'Quem permanece na palavra de Jesus conhece a verdade, e a verdade torna-o livre.', 'Que mentira me prende?'),
  '2027-03-18': dia('Gn 17, 3-9', 'Sl 104', '', 'Jo 8, 51-59', 'Abraão alegrou-se ao pensar no dia de Jesus. A promessa de Deus passa de geração em geração.', 'Quem me passou a fé?'),
  '2027-03-19': dia('2 Sm 7, 4-5a.12-14a.16', 'Sl 88', 'Rm 4, 13.16-18.22', 'Mt 1, 16.18-21.24a', 'José acorda e faz o que o Anjo lhe disse, sem uma palavra.', 'Que trabalho escondido faço por amor?'),
  '2027-03-20': dia('Ez 37, 21-28', 'Jr 31, 10-13', '', 'Jo 11, 45-56', 'Depois de Lázaro, decidem que Jesus tem de morrer. Ele vai dar a vida para juntar os filhos de Deus que andavam dispersos.', 'Que família ou grupo precisa de se voltar a juntar?'),
  '2027-03-21': dia('Is 50, 4-7', 'Sl 21', 'Fl 2, 6-11', 'Mc 14, 1–15, 47', 'Entramos com Jesus em Jerusalém e ouvimos o relato da sua Paixão.', 'Fico com Jesus também na hora difícil?'),
  '2027-03-22': dia('Is 42, 1-7', 'Sl 26', '', 'Jo 12, 1-11', 'Em Betânia, Maria derrama sobre os pés de Jesus um perfume caro, e a casa enche-se de aroma.', 'A quem posso dar o meu melhor, sem fazer contas?'),
  '2027-03-23': dia('Is 49, 1-6', 'Sl 70', '', 'Jo 13, 21-33.36-38', 'Judas sai, e é de noite. Pedro promete tudo, e vai falhar. Jesus continua à mesa com eles.', 'Que promessa falhei e posso recomeçar?'),
  '2027-03-24': dia('Is 50, 4-9a', 'Sl 68', '', 'Mt 26, 14-25', 'Judas combina o preço: trinta moedas. À mesa, cada um pergunta se será ele.', 'O que é que eu nunca venderia?'),
  '2027-03-25': dia('Ex 12, 1-8.11-14', 'Sl 115', '1 Cor 11, 23-26', 'Jo 13, 1-15', 'Na última ceia, Jesus levanta-se da mesa e lava os pés aos discípulos.', 'Que serviço humilde posso fazer hoje?'),
  '2027-03-26': dia('Is 52, 13–53, 12', 'Sl 30', 'Heb 4, 14-16; 5, 7-9', 'Jo 18, 1–19, 42', 'Hoje não há Missa. Ouvimos a Paixão segundo São João e adoramos a cruz.', 'Que cruz posso ajudar a levar?'),
  '2027-03-27': dia('Gn 1, 1–2, 2 (e outras leituras da Vigília)', 'Sl 117', 'Rm 6, 3-11', 'Mc 16, 1-7', 'Na noite da Vigília Pascal, o anjo anuncia: «Não está aqui, ressuscitou».', 'Que pedra quero que Deus retire do meu caminho?'),
  '2027-03-28': dia('At 10, 34a.37-43', 'Sl 117', 'Cl 3, 1-4', 'Jo 20, 1-9', 'O túmulo está vazio. Pedro e João correm, e João vê e acredita.', 'A quem vou dizer hoje que Jesus está vivo?'),
  '2027-03-29': dia('At 2, 14.22-33', 'Sl 15', '', 'Mt 28, 8-15', 'As mulheres correm do túmulo com medo e grande alegria, e é Jesus que lhes vem ao encontro.', 'Que alegria não consigo guardar só para mim?'),
  '2027-03-30': dia('At 2, 36-41', 'Sl 32', '', 'Jo 20, 11-18', 'Maria Madalena chora junto ao túmulo. Reconhece Jesus quando Ele a chama pelo nome.', 'Quem precisa que eu o chame pelo nome?'),
  '2027-03-31': dia('At 3, 1-10', 'Sl 104', '', 'Lc 24, 13-35', 'Dois discípulos voltam tristes para Emaús. Um desconhecido caminha com eles, e reconhecem-No ao partir do pão.', 'Com quem posso caminhar um bocado hoje?'),
  '2027-04-01': dia('At 3, 11-26', 'Sl 8', '', 'Lc 24, 35-48', 'Jesus aparece no meio dos discípulos e deseja-lhes a paz. Julgam ver um fantasma, e Ele mostra-lhes as mãos e os pés.', 'Que medo quero trocar por paz?'),
  '2027-04-02': dia('At 4, 1-12', 'Sl 117', '', 'Jo 21, 1-14', 'Depois de uma noite sem pescar nada, alguém na praia manda lançar a rede outra vez. E já há brasas acesas e pão.', 'Onde me apetece desistir, e vale a pena tentar outra vez?'),
  '2027-04-03': dia('At 4, 13-21', 'Sl 117', '', 'Mc 16, 9-15', 'Custou-lhes acreditar em Maria Madalena. Mesmo assim, Jesus envia-os ao mundo inteiro.', 'Acredito em quem me traz boas notícias?'),
  '2027-04-04': dia('At 4, 32-35', 'Sl 117', '1 Jo 5, 1-6', 'Jo 20, 19-31', 'Tomé quer ver para crer. Jesus mostra-lhe as mãos e o lado.', 'Que dúvida posso entregar hoje a Jesus?'),
  '2027-04-05': dia('Is 7, 10-14; 8, 10', 'Sl 39', 'Heb 10, 4-10', 'Lc 1, 26-38', 'O Anjo pergunta, e Maria responde: faça-se em mim.', 'A que me custa dizer que sim?'),
  '2027-04-06': dia('At 4, 32-37', 'Sl 92', '', 'Jo 3, 7b-15', 'O vento sopra onde quer: ouve-se, mas não se vê de onde vem. Assim é quem nasce do Espírito.', 'Deixo espaço para Deus me surpreender?'),
  '2027-04-07': dia('At 5, 17-26', 'Sl 33', '', 'Jo 3, 16-21', 'Deus não enviou o Filho para condenar o mundo, mas para o salvar. Quem pratica a verdade aproxima-se da luz.', 'O que preciso de trazer para a luz?'),
  '2027-04-08': dia('At 5, 27-33', 'Sl 33', '', 'Jo 3, 31-36', 'Quem vem do Céu fala do que viu. O Pai ama o Filho e pôs tudo nas suas mãos.', 'O que faço bem quando ninguém está a ver?'),
  '2027-04-09': dia('At 5, 34-42', 'Sl 26', '', 'Jo 6, 1-15', 'Um rapaz oferece cinco pães e dois peixes. Chegam para todos e ainda sobram doze cestos.', 'O que tenho na minha mochila que possa oferecer?'),
  '2027-04-10': dia('At 6, 1-7', 'Sl 32', '', 'Jo 6, 16-21', 'De noite, com o mar agitado, Jesus aproxima-Se da barca. Basta a sua voz para o medo passar.', 'Que voz me acalma?'),
  '2027-04-11': dia('At 3, 13-15.17-19', 'Sl 4', '1 Jo 2, 1-5a', 'Lc 24, 35-48', 'Jesus ressuscitado come peixe assado com os amigos. É mesmo Ele.', 'Com quem me posso sentar à mesa esta semana?'),
  '2027-04-12': dia('At 6, 8-15', 'Sl 118', '', 'Jo 6, 22-29', 'Procuram Jesus porque comeram pão. Ele convida-os a procurar o alimento que não se estraga.', 'O que me alimenta por dentro?'),
  '2027-04-13': dia('At 7, 51–8, 1a', 'Sl 30', '', 'Jo 6, 30-35', 'Jesus apresenta-Se como pão: quem vem ter com Ele não volta a ter fome.', 'De que é que tenho fome?'),
  '2027-04-14': dia('At 8, 1b-8', 'Sl 65', '', 'Jo 6, 35-40', 'A vontade do Pai é simples: que não se perca ninguém dos que confiou a Jesus.', 'Quem se afastou, e posso ir procurar?'),
  '2027-04-15': dia('At 8, 26-40', 'Sl 65', '', 'Jo 6, 44-51', 'Filipe senta-se ao lado de um viajante e explica-lhe a Escritura. No Evangelho, Jesus é o pão vivo que desceu do Céu.', 'Que pergunta sobre a fé gostava de fazer a alguém?'),
  '2027-04-16': dia('At 9, 1-20', 'Sl 116', '', 'Jo 6, 52-59', 'No caminho de Damasco, Saulo cai por terra e descobre a Quem andava a perseguir. No Evangelho, Jesus dá-Se como alimento.', 'O que já me fez mudar de caminho?'),
  '2027-04-17': dia('At 9, 31-42', 'Sl 115', '', 'Jo 6, 60-69', 'Muitos vão-se embora. Pedro, o nosso padroeiro, fica: não tem mais ninguém a quem ir.', 'O que me faz ficar?'),
  '2027-04-18': dia('At 4, 8-12', 'Sl 117', '1 Jo 3, 1-2', 'Jo 10, 11-18', 'O Bom Pastor conhece cada ovelha e dá a vida por ela.', 'Conheço pelo nome as pessoas de quem cuido?'),
  '2027-04-19': dia('At 11, 1-18', 'Sl 41', '', 'Jo 10, 1-10', 'Jesus é a porta do redil: quem entra por Ele encontra pastagem e vida em abundância.', 'A quem posso abrir a porta?'),
  '2027-04-20': dia('At 11, 19-26', 'Sl 86', '', 'Jo 10, 22-30', 'Ninguém arranca das mãos de Jesus aqueles que o Pai Lhe confiou.', 'Em que mãos me sinto em segurança?'),
  '2027-04-21': dia('At 12, 24–13, 5a', 'Sl 66', '', 'Jo 12, 44-50', 'Jesus vem como luz, para que ninguém fique às escuras. Não veio julgar, veio salvar.', 'Que canto da minha vida precisa de luz?'),
  '2027-04-22': dia('At 13, 13-25', 'Sl 88', '', 'Jo 13, 16-20', 'Depois de lavar os pés aos discípulos, Jesus diz-lhes que serão felizes se fizerem o mesmo.', 'Quando é que servir me fez feliz?'),
  '2027-04-23': dia('At 13, 26-33', 'Sl 2', '', 'Jo 14, 1-6', 'Há lugar para todos na casa do Pai. Jesus é o caminho até lá.', 'Quem já me espera na casa do Pai?'),
  '2027-04-24': dia('At 13, 44-52', 'Sl 97', '', 'Jo 14, 7-14', 'Filipe pede para ver o Pai. Jesus responde que, ao vê-Lo a Ele, já O viu.', 'Onde vi hoje o rosto de Deus?'),
  '2027-04-25': dia('At 9, 26-31', 'Sl 21', '1 Jo 3, 18-24', 'Jo 15, 1-8', 'Eu sou a videira, vós sois os ramos: separados, secamos.', 'O que me mantém ligado a Jesus durante a semana?'),
  '2027-04-26': dia('At 14, 5-18', 'Sl 113 B', '', 'Jo 14, 21-26', 'Quem ama guarda a palavra, e Deus faz dele a sua morada. O Espírito há de recordar-nos tudo.', 'Que palavra do Evangelho sei de cor?'),
  '2027-04-27': dia('At 14, 19-28', 'Sl 144', '', 'Jo 14, 27-31a', 'Jesus deixa a sua paz, que não é como a do mundo. Com ela, o coração não precisa de ter medo.', 'O que me tira a paz?'),
  '2027-04-28': dia('At 15, 1-6', 'Sl 121', '', 'Jo 15, 1-8', 'O agricultor corta ramos para a videira dar mais fruto. Cuidar também é podar.', 'O que está na hora de cortar?'),
  '2027-04-29': dia('1 Jo 1, 5–2, 2', 'Sl 102', '', 'Mt 11, 25-30', 'Deus revela-Se aos pequeninos. E quem anda cansado encontra descanso em Jesus.', 'Que peso entrego hoje a Jesus?'),
  '2027-04-30': dia('At 15, 22-31', 'Sl 56', '', 'Jo 15, 12-17', 'O maior amor é dar a vida pelos amigos. Fomos escolhidos para dar fruto que dure.', 'Que amigo preciso de procurar?'),
  '2027-05-01': dia('At 16, 1-10', 'Sl 99', '', 'Jo 15, 18-21', 'Seguir Jesus pode trazer incompreensão, como Lhe trouxe a Ele. Na memória de São José Operário pode ler-se Mt 13, 54-58, sobre o filho do carpinteiro.', 'Faço o meu trabalho com gosto e com justiça?'),
  '2027-05-02': dia('At 10, 25-26.34-35.44-48', 'Sl 97', '1 Jo 4, 7-10', 'Jo 15, 9-17', 'Já não vos chamo servos, chamo-vos amigos.', 'Trato Jesus como um amigo?'),
  '2027-05-03': dia('1 Cor 15, 1-8', 'Sl 18', '', 'Jo 14, 6-14', 'Filipe anda com Jesus há tanto tempo e ainda pede para ver o Pai. Também os Apóstolos aprenderam devagar.', 'O que ainda estou a aprender sobre Deus?'),
  '2027-05-04': dia('At 16, 22-34', 'Sl 137', '', 'Jo 16, 5-11', 'Jesus vai partir e os discípulos ficam tristes. Promete-lhes um Defensor que nunca os deixa sós.', 'Quem precisa hoje de quem o defenda?'),
  '2027-05-05': dia('At 17, 15.22–18, 1', 'Sl 148', '', 'Jo 16, 12-15', 'Há coisas que ainda não conseguimos compreender. O Espírito guia-nos, passo a passo, para a verdade.', 'Que pergunta posso deixar amadurecer?'),
  '2027-05-06': dia('At 18, 1-8', 'Sl 97', '', 'Jo 16, 16-20', 'Um pouco de tempo sem O ver, e depois de novo. Jesus promete que a tristeza se vai transformar em alegria.', 'A quem posso fazer companhia na tristeza?'),
  '2027-05-07': dia('At 18, 9-18', 'Sl 46', '', 'Jo 16, 20-23a', 'Como a mãe que esquece as dores quando o filho nasce, assim será a alegria que Jesus promete.', 'Que alegria ninguém me pode tirar?'),
  '2027-05-08': dia('At 18, 23-28', 'Sl 46', '', 'Jo 16, 23b-28', 'Jesus convida a pedir em seu nome, com à-vontade: o próprio Pai nos ama.', 'Que pedido ainda não fiz a Deus?'),
  '2027-05-09': dia('At 1, 1-11', 'Sl 46', 'Ef 1, 17-23', 'Mc 16, 15-20', 'Jesus sobe ao Pai e deixa-nos a missão nas mãos.', 'Que missão é a minha, aqui e agora?'),
  '2027-05-10': dia('At 19, 1-8', 'Sl 67', '', 'Jo 16, 29-33', 'Jesus não promete uma vida sem dificuldades. Promete que já venceu aquilo que nos assusta.', 'Que dificuldade posso enfrentar hoje com mais confiança?'),
  '2027-05-11': dia('At 20, 17-27', 'Sl 67', '', 'Jo 17, 1-11a', 'Na véspera da Paixão, Jesus levanta os olhos ao Céu e reza pelos seus amigos.', 'Por quem rezo todos os dias?'),
  '2027-05-12': dia('At 20, 28-38', 'Sl 67', '', 'Jo 17, 11b-19', 'Jesus pede ao Pai que guarde os seus unidos e não os tire do mundo: é nele que são enviados.', 'Onde posso construir união, em vez de divisão?'),
  '2027-05-13': dia('Ap 11, 19a; 12, 1-6a.10ab', 'Sl 44', '', 'Lc 11, 27-28', 'Uma mulher elogia a mãe de Jesus. Ele aponta mais longe: feliz é quem escuta a palavra de Deus e a põe em prática, como Maria.', 'Que intenção levo hoje a Nossa Senhora de Fátima?'),
  '2027-05-14': dia('At 1, 15-17.20-26', 'Sl 112', '', 'Jo 15, 9-17', 'Falta um entre os Doze, e a sorte cai em Matias. Não fomos nós que escolhemos Jesus: foi Ele que nos escolheu.', 'Para que serviço já me chamaram, sem eu contar?'),
  '2027-05-15': dia('At 28, 16-20.30-31', 'Sl 10', '', 'Jo 21, 20-25', 'Pedro quer saber o que vai acontecer a João. Jesus responde-lhe que o importante é segui-Lo.', 'Comparo-me demasiado com os outros?'),
  '2027-05-16': dia('At 2, 1-11', 'Sl 103', '1 Cor 12, 3b-7.12-13', 'Jo 20, 19-23', 'Jesus sopra sobre os discípulos: «Recebei o Espírito Santo».', 'Que dom do Espírito peço hoje?'),
  '2027-05-17': dia('Gn 3, 9-15.20 (ou At 1, 12-14)', 'Sl 86', '', 'Jo 19, 25-34', 'Junto à cruz, Jesus entrega Maria ao discípulo, e o discípulo a Maria. Ela é Mãe da Igreja.', 'Que mãe precisa hoje de um gesto meu?'),
  '2027-05-18': dia('Sir 2, 1-13', 'Sl 36', '', 'Mc 9, 30-37', 'Discutiam qual deles era o maior. Jesus põe uma criança no meio e abraça-a.', 'Como recebemos as crianças na nossa comunidade?'),
  '2027-05-19': dia('Sir 4, 12-22', 'Sl 118', '', 'Mc 9, 38-40', 'Quem não é contra nós é por nós. O bem também se faz fora do nosso grupo.', 'Que bem vejo fazer a quem não é dos nossos?'),
  '2027-05-20': dia('Sir 5, 1-10', 'Sl 1', '', 'Mc 9, 41-50', 'Um copo de água dado por amor não fica esquecido. E nada é mais grave do que fazer tropeçar um pequenino.', 'A quem posso dar hoje um copo de água?'),
  '2027-05-21': dia('Sir 6, 5-17', 'Sl 118', '', 'Mc 10, 1-12', 'Jesus lembra o princípio: os dois serão um só. A primeira leitura fala do amigo fiel, que é um tesouro.', 'Como cuido das relações que mais me importam?'),
  '2027-05-22': dia('Sir 17, 1-13', 'Sl 102', '', 'Mc 10, 13-16', 'Afastam as crianças, e Jesus indigna-Se. Toma-as nos braços e abençoa-as.', 'O que posso aprender com uma criança?'),
  '2027-05-23': dia('Dt 4, 32-34.39-40', 'Sl 32', 'Rm 8, 14-17', 'Mt 28, 16-20', 'Em nome do Pai, do Filho e do Espírito Santo. E Jesus promete estar connosco todos os dias.', 'Faço o sinal da cruz com atenção?'),
  '2027-05-24': dia('Sir 17, 20-28', 'Sl 31', '', 'Mc 10, 17-27', 'Um homem rico corre para Jesus e vai-se embora triste. Só lhe faltava uma coisa: deixar o que o prendia.', 'O que me prende mais: o que tenho ou o que quero ter?'),
  '2027-05-25': dia('Sir 35, 1-15', 'Sl 49', '', 'Mc 10, 28-31', 'Pedro faz contas ao que deixou. Jesus promete cem vezes mais, e uma família sem medida.', 'O que já recebi por ter dado?'),
  '2027-05-26': dia('Sir 36, 1-2a.5-6.13-19', 'Sl 78', '', 'Mc 10, 32-45', 'Tiago e João querem os melhores lugares. Jesus não veio para ser servido, mas para servir.', 'Procuro o lugar de quem manda ou de quem ajuda?'),
  '2027-05-27': dia('Ex 24, 3-8', 'Sl 115', 'Heb 9, 11-15', 'Mc 14, 12-16.22-26', 'Tomai: isto é o meu Corpo. A Eucaristia sai connosco para a rua.', 'Como me preparo para a comunhão?'),
  '2027-05-28': dia('Sir 44, 1.9-13', 'Sl 149', '', 'Mc 11, 11-26', 'Uma figueira cheia de folhas e sem fruto, e um Templo feito mercado. Jesus pede uma casa de oração para todos.', 'Que fruto há por trás das minhas folhas?'),
  '2027-05-29': dia('Sir 51, 17-27', 'Sl 18', '', 'Mc 11, 27-33', 'Perguntam a Jesus com que autoridade age. Ele devolve a pergunta, e ninguém se atreve a responder.', 'De que perguntas ando a fugir?'),
  '2027-05-30': dia('Dt 5, 12-15', 'Sl 80', '2 Cor 4, 6-11', 'Mc 2, 23–3, 6', 'O sábado foi feito para o homem, e não o homem para o sábado.', 'Que pessoa vale mais do que a minha agenda?'),
  '2027-05-31': dia('Sf 3, 14-18 (ou Rm 12, 9-16b)', 'Is 12, 2-6', '', 'Lc 1, 39-56', 'Maria faz-se ao caminho para ajudar Isabel. João, o nosso padroeiro, salta de alegria ainda no ventre da mãe.', 'Que visita ando a adiar?'),
  '2027-06-01': dia('Tb 2, 9-14', 'Sl 111', '', 'Mc 12, 13-17', 'Querem apanhar Jesus com uma moeda. A César o que é de César, e a Deus o que é de Deus: nós somos d’Ele.', 'Que parte do meu tempo dou a Deus?'),
  '2027-06-02': dia('Tb 3, 1-11a.16-17a', 'Sl 24', '', 'Mc 12, 18-27', 'Deus não é Deus de mortos, mas de vivos. Quem amamos não se perde.', 'De quem tenho hoje saudades?'),
  '2027-06-03': dia('Tb 6, 10-11; 7, 1.9-17; 8, 4-9a', 'Sl 127', '', 'Mc 12, 28b-34', 'Um escriba percebe que amar vale mais do que todos os sacrifícios. Não está longe do Reino de Deus.', 'O que me falta para amar melhor?'),
  '2027-06-04': dia('Os 11, 1.3-4.8c-9', 'Is 12, 2-6', 'Ef 3, 8-12.14-19', 'Jo 19, 31-37', 'Do lado aberto de Jesus saem sangue e água: um coração que se dá até ao fim.', 'A quem preciso de abrir o coração?'),
  '2027-06-05': dia('Is 61, 9-11', '1 Sm 2, 1.4-8', '', 'Lc 2, 41-51', 'Maria e José procuram Jesus durante três dias. A mãe não compreende tudo, mas guarda tudo no coração.', 'O que guardo no coração sem ainda perceber?'),
  '2027-06-06': dia('Gn 3, 9-15', 'Sl 129', '2 Cor 4, 13–5, 1', 'Mc 3, 20-35', 'Uma casa dividida não se aguenta de pé. Quem faz a vontade de Deus é da família de Jesus.', 'Que divisão posso ajudar a sarar?'),
  '2027-06-07': dia('2 Cor 1, 1-7', 'Sl 33', '', 'Mt 5, 1-12', 'No alto do monte, Jesus chama felizes aos pobres, aos mansos e aos que fazem a paz.', 'Qual das bem-aventuranças é a minha?'),
  '2027-06-08': dia('2 Cor 1, 18-22', 'Sl 118', '', 'Mt 5, 13-16', 'Somos sal e luz. O sal não se vê na comida, mas nota-se logo quando falta.', 'Onde é que a minha presença faz falta?'),
  '2027-06-09': dia('2 Cor 3, 4-11', 'Sl 98', '', 'Mt 5, 17-19', 'Nem a mais pequena letra da Lei se perde. Quem a cumpre e ensina é grande no Reino.', 'Ensino mais com palavras ou com o exemplo?'),
  '2027-06-10': dia('Dn 10, 2a.5-6.12-14ab', 'Sl 90', '', 'Lc 2, 8-14', 'De noite, um anjo diz aos pastores que não tenham medo. No Dia de Portugal, lembramos o Anjo que guarda o nosso povo.', 'O que peço hoje para o meu país?'),
  '2027-06-11': dia('At 11, 21b-26; 13, 1-3', 'Sl 97', '', 'Mt 10, 7-13', 'Barnabé quer dizer «filho da consolação»: animava todos. Jesus envia os seus de mãos livres, a dar de graça.', 'Quem precisa hoje de uma palavra de ânimo?'),
  '2027-06-12': dia('2 Cor 5, 14-21', 'Sl 102', '', 'Mt 5, 33-37', 'Não é preciso jurar: basta que o sim seja sim e que o não seja não.', 'As pessoas podem contar com a minha palavra?'),
  '2027-06-13': dia('Ez 17, 22-24', 'Sl 91', '2 Cor 5, 6-10', 'Mc 4, 26-34', 'O Reino cresce como o grão de mostarda, a mais pequena das sementes.', 'Que semente pequena posso lançar hoje?'),
  '2027-06-14': dia('2 Cor 6, 1-10', 'Sl 97', '', 'Mt 5, 38-42', 'Olho por olho não resolve nada. Jesus propõe quebrar a corrente e dar mais do que nos pedem.', 'Que resposta torta posso não devolver?'),
  '2027-06-15': dia('2 Cor 8, 1-9', 'Sl 145', '', 'Mt 5, 43-48', 'O sol nasce para os bons e para os maus. Assim é o amor do Pai.', 'Quem deixo de fora da minha oração?'),
  '2027-06-16': dia('2 Cor 9, 6-11', 'Sl 111', '', 'Mt 6, 1-6.16-18', 'Dar sem tocar a trombeta e rezar de porta fechada. Deus ama quem dá com alegria.', 'Quando dou, dou com alegria?'),
  '2027-06-17': dia('2 Cor 11, 1-11', 'Sl 110', '', 'Mt 6, 7-15', 'O Pai sabe do que precisamos antes de Lho pedirmos. O Pai-nosso chega para tudo.', 'Com quem aprendi a rezar?'),
  '2027-06-18': dia('2 Cor 11, 18.21b-30', 'Sl 33', '', 'Mt 6, 19-23', 'O coração vai atrás do que tratamos como tesouro. Os tesouros do Céu não enferrujam.', 'Onde gasto o melhor do meu dia?'),
  '2027-06-19': dia('2 Cor 12, 1-10', 'Sl 33', '', 'Mt 6, 24-34', 'As aves não semeiam e os lírios não fiam, e o Pai cuida deles. A cada dia basta o seu cuidado.', 'Que preocupação posso deixar para amanhã?'),
  '2027-06-20': dia('Jb 38, 1.8-11', 'Sl 106', '2 Cor 5, 14-17', 'Mc 4, 35-41', 'Jesus acalma o mar e pergunta: porque estais tão assustados?', 'Acredito que Jesus vai na minha barca?'),
  '2027-06-21': dia('Gn 12, 1-9', 'Sl 32', '', 'Mt 7, 1-5', 'É fácil ver o cisco no olho do irmão. Mais difícil é dar pela trave no nosso.', 'Que defeito meu me irrita nos outros?'),
  '2027-06-22': dia('Gn 13, 2.5-18', 'Sl 14', '', 'Mt 7, 6.12-14', 'A regra de ouro cabe em poucas palavras: fazer aos outros o que queremos que nos façam.', 'Como gostava que me tratassem hoje?'),
  '2027-06-23': dia('Gn 15, 1-12.17-18', 'Sl 104', '', 'Mt 7, 15-20', 'Uma árvore conhece-se pelos frutos. As palavras bonitas não chegam.', 'Que frutos vê em mim quem vive comigo?'),
  '2027-06-24': dia('Is 49, 1-6', 'Sl 138', 'At 13, 22-26', 'Lc 1, 57-66.80', 'Nasce o nosso padroeiro: «O seu nome é João».', 'Que história tem o meu nome?'),
  '2027-06-25': dia('Gn 17, 1.9-10.15-22', 'Sl 127', '', 'Mt 8, 1-4', 'Ao descer do monte, Jesus encontra um leproso de joelhos. Estende a mão e toca-lhe.', 'Peço ajuda quando preciso?'),
  '2027-06-26': dia('Gn 18, 1-15', 'Lc 1, 46-55', '', 'Mt 8, 5-17', 'Um centurião pede pelo seu servo e não se acha digno. Repetimos as suas palavras antes da comunhão.', 'Por quem intercedo hoje?'),
  '2027-06-27': dia('Sb 1, 13-15; 2, 23-24', 'Sl 29', '2 Cor 8, 7.9.13-15', 'Mc 5, 21-43', 'Jesus pega na mão da menina e diz: levanta-te.', 'Quem precisa que eu lhe dê a mão?'),
  '2027-06-28': dia('Gn 18, 16-33', 'Sl 102', '', 'Mt 8, 18-22', 'As raposas têm tocas, e Jesus não tem onde reclinar a cabeça. Segui-Lo não admite adiamentos.', 'O que ando sempre a deixar para depois?'),
  '2027-06-29': dia('At 12, 1-11', 'Sl 33', '2 Tm 4, 6-8.17-18', 'Mt 16, 13-19', '«Tu és Pedro, e sobre esta pedra edificarei a minha Igreja.» É a festa do nosso padroeiro.', 'Em que sou pedra firme para os outros?'),
  '2027-06-30': dia('Gn 21, 5.8-20', 'Sl 33', '', 'Mt 8, 28-34', 'Jesus liberta dois homens que ninguém conseguia conter. A gente da terra, com medo, pede-Lhe que se vá embora.', 'Que mudança boa me mete medo?'),

  /* Daqui para a frente, só domingos e grandes dias, até ao fim do ano litúrgico */
  '2027-07-04': dia('Ez 2, 2-5', 'Sl 122', '2 Cor 12, 7-10', 'Mc 6, 1-6', 'Em Nazaré, não acreditam que Deus fale por um vizinho. Jesus admira-Se e continua o seu caminho.', 'Reconheço Deus em quem vejo todos os dias?'),
  '2027-07-11': dia('Am 7, 12-15', 'Sl 84', 'Ef 1, 3-14', 'Mc 6, 7-13', 'Dois a dois, sem pão nem dinheiro: a missão vive da confiança e de quem abre a porta.', 'Com quem gostava de partir em missão?'),
  '2027-07-18': dia('Jr 23, 1-6', 'Sl 22', 'Ef 2, 13-18', 'Mc 6, 30-34', 'Jesus chama os amigos para descansarem um pouco. Cuida de quem cuida, e olha para a multidão como ovelhas sem pastor.', 'Nas férias, onde encontro tempo para Deus?'),
  '2027-07-25': dia('2 Rs 4, 42-44', 'Sl 144', 'Ef 4, 1-6', 'Jo 6, 1-15', 'André repara num rapaz com cinco pães e dois peixes. Com o pouco de um, comem todos.', 'Reparo no que os mais novos têm para dar?'),
  '2027-08-01': dia('Ex 16, 2-4.12-15', 'Sl 77', 'Ef 4, 17.20-24', 'Jo 6, 24-35', 'A multidão quer mais pão. Jesus oferece-Se a Si mesmo: o pão que dá a vida.', 'Procuro Jesus ou só o que Ele me pode dar?'),
  '2027-08-06': dia('Dn 7, 9-10.13-14 (ou 2 Pe 1, 16-19)', 'Sl 96', '', 'Mc 9, 2-10', 'No monte, as vestes de Jesus brilham como nunca. Pedro queria lá ficar, mas é preciso descer.', 'Que momento de luz guardo para os dias difíceis?'),
  '2027-08-08': dia('1 Rs 19, 4-8', 'Sl 33', 'Ef 4, 30–5, 2', 'Jo 6, 41-51', 'Elias desiste e adormece, e um anjo acorda-o com pão. Também nós precisamos de força para o caminho.', 'Quem me deu força quando eu quis desistir?'),
  '2027-08-15': dia('Ap 11, 19a; 12, 1-6a.10ab', 'Sl 44', '1 Cor 15, 20-27', 'Lc 1, 39-56', 'Maria canta o Deus que levanta os humildes. Hoje celebramos que Ele a levou para junto de Si, em corpo e alma.', 'Que maravilhas fez Deus na minha vida?'),
  '2027-08-22': dia('Js 24, 1-2a.15-17.18b', 'Sl 33', 'Ef 5, 21-32', 'Jo 6, 60-69', 'As palavras de Jesus parecem duras, e muitos partem. Ele pergunta aos Doze se também querem ir.', 'Quando tive vontade de me afastar, o que me segurou?'),
  '2027-08-29': dia('Dt 4, 1-2.6-8', 'Sl 14', 'Tg 1, 17-18.21b-22.27', 'Mc 7, 1-8.14-15.21-23', 'Não é o que entra pela boca que nos mancha: é o que sai do coração.', 'O que sai do meu coração quando perco a paciência?'),
  '2027-09-05': dia('Is 35, 4-7a', 'Sl 145', 'Tg 2, 1-5', 'Mc 7, 31-37', 'Jesus leva um surdo à parte, toca-lhe nos ouvidos e abre-lhos.', 'Quem precisa que eu o escute com tempo?'),
  '2027-09-12': dia('Is 50, 5-9a', 'Sl 114', 'Tg 2, 14-18', 'Mc 8, 27-35', 'Pedro acerta na resposta, mas recusa a cruz. São Tiago avisa: a fé sem obras está morta.', 'Que obra mostra a minha fé?'),
  '2027-09-14': dia('Nm 21, 4b-9', 'Sl 77', 'Fl 2, 6-11', 'Jo 3, 13-17', 'A cruz, que era castigo, tornou-se sinal de amor. Nela, Deus salva o mundo em vez de o condenar.', 'O que vejo quando olho para a cruz?'),
  '2027-09-19': dia('Sb 2, 12.17-20', 'Sl 53', 'Tg 3, 16–4, 3', 'Mc 9, 30-37', 'Pelo caminho, os discípulos discutiam lugares. Jesus senta-Se e explica: o primeiro é o que serve todos.', 'Que lugar costumo procurar?'),
  '2027-09-26': dia('Nm 11, 25-29', 'Sl 18', 'Tg 5, 1-6', 'Mc 9, 38-43.45.47-48', 'João quer impedir quem faz o bem sem ser do grupo. Jesus não deixa.', 'Fico contente quando outros fazem o que eu gostava de fazer?'),
  '2027-10-03': dia('Gn 2, 18-24', 'Sl 127', 'Heb 2, 9-11', 'Mc 10, 2-16', 'Ninguém foi feito para viver só. Jesus defende o amor fiel e abre os braços às crianças.', 'Que família posso apoiar esta semana?'),
  '2027-10-10': dia('Sb 7, 7-11', 'Sl 89', 'Heb 4, 12-13', 'Mc 10, 17-30', 'Jesus olha com amor para o homem rico e convida-o a deixar tudo. O que nós não conseguimos, Deus consegue.', 'O que tenho a mais e a outros faz falta?'),
  '2027-10-17': dia('Is 53, 10-11', 'Sl 32', 'Heb 4, 14-16', 'Mc 10, 35-45', 'Tiago e João pedem glória, e Jesus oferece-lhes um cálice. Grande é quem se faz servo.', 'Uso o que sei para mandar ou para servir?'),
  '2027-10-24': dia('Jr 31, 7-9', 'Sl 125', 'Heb 5, 1-6', 'Mc 10, 46-52', 'Bartimeu, cego, grita à beira da estrada, e mandam-no calar. Jesus para e pergunta-lhe o que quer.', 'Se Jesus me perguntasse o que quero, que Lhe diria?'),
  '2027-10-31': dia('Dt 6, 2-6', 'Sl 17', 'Heb 7, 23-28', 'Mc 12, 28b-34', 'Deus é um só. Amá-Lo com todo o coração e amar o próximo é o centro de tudo.', 'O que está no centro da minha vida?'),
  '2027-11-01': dia('Ap 7, 2-4.9-14', 'Sl 23', '1 Jo 3, 1-3', 'Mt 5, 1-12a', 'Uma multidão que ninguém pode contar, de todas as terras. Muitos santos viveram na porta ao lado.', 'Que santo da porta ao lado conheci?'),
  '2027-11-02': dia('Jb 19, 1.23-27a', 'Sl 26', '2 Cor 4, 14–5, 1', 'Mt 11, 25-30', 'Rezamos por quem já partiu, com Jesus que dá descanso a quem está cansado. Neste dia há várias Missas, e as leituras podem ser outras.', 'Por quem acendo hoje uma vela?'),
  '2027-11-07': dia('1 Rs 17, 10-16', 'Sl 145', 'Heb 9, 24-28', 'Mc 12, 38-44', 'Uma viúva pobre deita duas moedas no cofre. Deu mais do que todos, porque deu o que lhe fazia falta.', 'Dou do que me sobra ou do que me custa?'),
  '2027-11-14': dia('Dn 12, 1-3', 'Sl 15', 'Heb 10, 11-14.18', 'Mc 13, 24-32', 'Quando a figueira ganha folhas, o verão está perto. Tudo passa, e as palavras de Jesus ficam.', 'Que sinais de esperança vejo à minha volta?'),
  '2027-11-21': dia('Dn 7, 13-14', 'Sl 92', 'Ap 1, 5-8', 'Jo 18, 33b-37', 'Diante de Pilatos está um Rei sem exército nem trono. Veio dar testemunho da verdade.', 'Quem manda no meu coração?')
};

export const leiturasDoDia = (iso) => (Object.hasOwn(LEITURAS, iso) ? LEITURAS[iso] : null);

export function ligacaoOficial(iso) {
  const [ano, mes, d] = iso.split('-').map(Number);
  return `https://www.liturgia.pt/liturgiadiaria/dia.php?data=${ano}-${mes}-${d}`;
}

/* Oração diária em áudio, com vozes portuguesas, inspirada no Evangelho */
export const ligacaoPassoARezar = (iso) => `https://passo-a-rezar.net/reprodutor/${iso}`;

/* ---------- As referências, para serem ouvidas ---------- */

const LIVROS = {
  Gn: 'Livro do Génesis', Ex: 'Livro do Êxodo', Lv: 'Livro do Levítico', Nm: 'Livro dos Números', Dt: 'Livro do Deuteronómio',
  Js: 'Livro de Josué', Jz: 'Livro dos Juízes', Rt: 'Livro de Rute',
  '1 Sm': 'Primeiro Livro de Samuel', '2 Sm': 'Segundo Livro de Samuel', '1 Rs': 'Primeiro Livro dos Reis',
  '2 Rs': 'Segundo Livro dos Reis', '1 Cr': 'Primeiro Livro das Crónicas', '2 Cr': 'Segundo Livro das Crónicas',
  Esd: 'Livro de Esdras', Ne: 'Livro de Neemias', Tb: 'Livro de Tobias', Jdt: 'Livro de Judite', Est: 'Livro de Ester',
  '1 Mac': 'Primeiro Livro dos Macabeus', '2 Mac': 'Segundo Livro dos Macabeus',
  Jb: 'Livro de Job', Sl: 'Salmo', Pr: 'Livro dos Provérbios', Ecl: 'Livro do Eclesiastes', Qo: 'Livro do Eclesiastes',
  Ct: 'Cântico dos Cânticos', Sb: 'Livro da Sabedoria', Sir: 'Livro de Ben-Sirá',
  Is: 'Livro de Isaías', Jr: 'Livro de Jeremias', Lm: 'Lamentações de Jeremias', Bar: 'Livro de Baruc',
  Ez: 'Profecia de Ezequiel', Dn: 'Profecia de Daniel', Os: 'Profecia de Oseias', Jl: 'Profecia de Joel',
  Am: 'Profecia de Amós', Ab: 'Profecia de Abdias', Jn: 'Profecia de Jonas', Mq: 'Profecia de Miqueias',
  Na: 'Profecia de Naum', Hab: 'Profecia de Habacuc', Sf: 'Profecia de Sofonias', Ag: 'Profecia de Ageu',
  Zc: 'Profecia de Zacarias', Ml: 'Profecia de Malaquias',
  Mt: 'Evangelho segundo São Mateus', Mc: 'Evangelho segundo São Marcos', Lc: 'Evangelho segundo São Lucas', Jo: 'Evangelho segundo São João',
  At: 'Atos dos Apóstolos', Rm: 'Carta de São Paulo aos Romanos', '1 Cor': 'Primeira Carta de São Paulo aos Coríntios',
  '2 Cor': 'Segunda Carta de São Paulo aos Coríntios', Gl: 'Carta de São Paulo aos Gálatas', Ef: 'Carta de São Paulo aos Efésios',
  Fl: 'Carta de São Paulo aos Filipenses', Cl: 'Carta de São Paulo aos Colossenses',
  '1 Ts': 'Primeira Carta de São Paulo aos Tessalonicenses', '2 Ts': 'Segunda Carta de São Paulo aos Tessalonicenses',
  '1 Tm': 'Primeira Carta de São Paulo a Timóteo', '2 Tm': 'Segunda Carta de São Paulo a Timóteo',
  Tt: 'Carta de São Paulo a Tito', Flm: 'Carta de São Paulo a Filémon', Heb: 'Carta aos Hebreus',
  Tg: 'Carta de São Tiago', '1 Pe': 'Primeira Carta de São Pedro', '2 Pe': 'Segunda Carta de São Pedro',
  '1 Jo': 'Primeira Carta de São João', '2 Jo': 'Segunda Carta de São João', '3 Jo': 'Terceira Carta de São João',
  Jd: 'Carta de São Judas', Ap: 'Livro do Apocalipse'
};

/* «1-5.8b-12.16» → «versículos 1 a 5, 8 a 12 e 16»; «15.22–18, 1» passa para o capítulo seguinte */
function versiculosPorExtenso(versiculos) {
  const partes = versiculos.replace(/(\d)[a-d]+/g, '$1').split('.');
  const atravessa = partes.at(-1).includes('–') ? partes.pop().split(/–|, /) : null;
  const ditos = partes.map((p) => p.replace('-', ' a '));
  const plural = ditos.length > 1 || ditos[0]?.includes(' a ');
  return [
    ditos.length && `${plural ? 'versículos' : 'versículo'} ${listar(ditos)}`,
    atravessa && `do versículo ${atravessa[0]} ao capítulo ${atravessa[1]}, versículo ${atravessa[2]}`
  ].filter(Boolean).join(' e ');
}

function citacaoPorExtenso(citacao) {
  const match = citacao.match(/^((?:\d )?\p{L}+) (.+)$/u);
  if (!match) return citacao;
  const [, livro, resto] = match;
  if (livro === 'Sl') {
    const [numero, ...versiculos] = resto.split(', ');
    return versiculos.length
      ? `${LIVROS.Sl} ${numero}, ${versiculosPorExtenso(versiculos.join(', '))}`
      : `${LIVROS.Sl} ${resto}`;
  }
  const nomeLivro = LIVROS[livro] ?? livro;
  return [nomeLivro, resto.split('; ').map((passagem) => {
    const [capitulo, ...versiculos] = passagem.split(', ');
    return versiculos.length
      ? `capítulo ${capitulo}, ${versiculosPorExtenso(versiculos.join(', '))}`
      : `capítulo ${capitulo}`;
  }).join('; ')].join(', ');
}

/* «Lc 1, 57-66» → «Evangelho segundo São Lucas, capítulo 1, versículos 57 a 66» */
export function referenciaPorExtenso(referencia) {
  const [, principal, ligacao, outra] = referencia.match(/^(.+?)(?: \((ou|e) (.+)\))?$/);
  const dita = citacaoPorExtenso(principal);
  if (ligacao === 'ou') return `${dita}, ou, em alternativa, ${citacaoPorExtenso(outra)}`;
  return ligacao ? `${dita}, e ${outra}` : dita;
}

const SIGLAS_LIVROS = Object.keys(LIVROS).sort((a, b) => b.length - a.length).join('|');
const RE_CITACAO = new RegExp(
  `(?<!\\d )\\b(?:${SIGLAS_LIVROS}) \\d+, \\d+[\\da-d]*(?:[.-]\\d+[a-d]*)*(?:–\\d+, \\d+[\\da-d]*(?:[.-]\\d+[a-d]*)*)?`,
  'g'
);

function artigoDoLivro(dita) {
  if (/^Atos/.test(dita)) return 'os';
  if (/^Lamentações/.test(dita)) return 'as';
  if (/^(?:Carta|Profecia|(?:Primeira|Segunda|Terceira) Carta)/.test(dita)) return 'a';
  return 'o';
}

/* As citações bíblicas que aparecem no meio de um resumo */
export const comReferenciasPorExtenso = (texto) => texto.replace(RE_CITACAO, (citacao) => {
  const dita = referenciaPorExtenso(citacao);
  return `${artigoDoLivro(dita)} ${dita}`;
});
