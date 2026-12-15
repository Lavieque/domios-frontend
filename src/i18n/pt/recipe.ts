// Página da receita.

export const recipe = {
  sourceSite: "site de origem",
  hours: (h: number) => `${h} h`,
  hoursMinutes: (h: number, m: number) => `${h} h ${m} min`,
  minutes: (m: number) => `${m} min`,
  openFailed: "Não deu para abrir esta receita.",
  backToRecipes: "Voltar às receitas",
  back: "Voltar",
  recipes: "Receitas",
  defaultListName: "Compras",
  time: "Tempo",
  prep: "Preparação",
  cook: "Cozedura",
  servings: "Porções",
  difficulty: "Dificuldade",
  addToPlan: "Adicionar ao plano",
  sending: "A pôr na lista…",
  sendToList: "Pôr na lista de compras",
  nothingToAdd: (list: string) => `Nada a acrescentar a «${list}»: o que a receita pede já está em casa ou na lista.`,
  added: (n: number, list: string) =>
    `${n} ${n === 1 ? "ingrediente que falta foi" : "ingredientes que faltam foram"} para «${list}».`,
  original: (host: string) => `Receita original em ${host}`,
  needHousehold: { before: "Para planear refeições,", link: "cria primeiro a tua casa", after: "." },
  addedOn: (date: string) => `Adicionada a ${date}.`,
  seeWeek: "Ver o plano dessa semana",
  ingredients: "Ingredientes",
  portions: (n: number): string => (n === 1 ? "1 porção" : `${n} porções`),
  fewerPortions: "Menos uma porção",
  morePortions: "Mais uma porção",
  noIngredients: "Sem ingredientes registados.",
  optional: " (opcional)",
  uncheckAll: "Desmarcar todos",
  method: "Preparação",
  steps: (n: number): string => (n === 1 ? "1 passo" : `${n} passos`),
  noSteps: "Sem passos registados.",
  // O método desta receita veio da página de onde foi importada, e não o mostramos enquanto não for
  // reescrito (DomiOS_Plano_Legal_Publico.md, fase 3). Os ingredientes e os tempos continuam à vista.
  instructionsWithheld:
    "O método desta receita foi escrito pela fonte original e não é mostrado aqui. Os ingredientes, as quantidades e os tempos são informação factual e ficam.",
};
