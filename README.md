# DevCard — explorador de perfis do GitHub

Busque qualquer usuário do GitHub e veja, em uma tela só, o perfil, a composição
de linguagens dos repositórios públicos e a lista de projetos com filtro e
ordenação. Escrito em TypeScript no modo estrito, sem `any`.

![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-53%20testes-6E9F18?logo=vitest&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue)

## Demonstração

> Adicione aqui um GIF ou print da interface (`docs/preview.png`).
> Se publicar na Vercel ou no GitHub Pages, coloque o link logo abaixo.

## Funcionalidades

- **Busca por nome de usuário**, com validação no formato oficial do GitHub
- **Faixa de linguagens** calculada a partir dos repositórios, nas cores que o
  próprio GitHub usa
- **Lista de repositórios** com filtro por linguagem, opção de esconder forks e
  ordenação por estrelas, atualização ou nome
- **URL compartilhável**: cada busca vira `?user=nome`, e o botão voltar funciona
- **Estados tratados um a um**: carregando (esqueleto), perfil inexistente,
  limite da API atingido, falha de rede e nome inválido — cada um com a
  mensagem que diz o que fazer
- **Requisições canceladas** com `AbortController` quando uma nova busca começa

## Stack

| Camada | Escolha | Por quê |
| --- | --- | --- |
| Linguagem | TypeScript estrito | `strict`, `noUncheckedIndexedAccess` e `exactOptionalPropertyTypes` ligados |
| Interface | React 18 + Vite 7 | Build rápido, sem configuração extra |
| Dados | API pública do GitHub via `fetch` | Sem dependência de cliente HTTP |
| Estilos | CSS puro com custom properties | Controle total, zero runtime |
| Testes | Vitest + Testing Library | `fetch` mockado, sem servidor de testes |
| CI | GitHub Actions | Verifica tipos, testes e build a cada push |

## Como rodar

```bash
git clone https://github.com/Bruno-GabrielDev/devcard.git
cd devcard
npm install
npm run dev
```

A aplicação sobe em `http://localhost:5173`.

> A API pública do GitHub aceita **60 requisições por hora** sem autenticação, e
> cada busca consome duas (perfil e repositórios). Se o limite estourar, a tela
> avisa em vez de quebrar.

### Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run typecheck` | Verifica os tipos sem gerar arquivos |
| `npm test` | Roda a suíte de testes |
| `npm run build` | Verifica os tipos e gera o build em `dist/` |

## Arquitetura

```
src/
├── components/     # SearchBar, ProfileCard, LanguageBar, RepositoryList, StateMessage
├── hooks/          # useGitHubProfile (busca + cancelamento), useQueryParam (URL)
├── lib/            # github.ts (cliente), languages.ts, repositories.ts, types.ts
├── styles/         # tokens de design e estilos globais
└── test/           # fixtures tipadas + testes
```

### O que o TypeScript está fazendo aqui

**União discriminada para o estado da requisição.** Em vez de três booleanos que
podem se contradizer, o estado é um tipo só:

```ts
type RequestState<TData, TError = Error> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: TData }
  | { status: 'error'; error: TError }
```

Não existe "carregando com dados" nem "erro com dados": o compilador só libera
`state.data` depois de checar `state.status === 'success'`. Isso elimina a
classe de bug em que a tela mostra dados antigos durante um erro.

**Erros classificados, não strings.** `GitHubError` carrega um `kind` que é uma
união fechada (`'not-found' | 'rate-limit' | 'network' | 'invalid-login' |
'unknown'`). O `switch` em `describeError` é exaustivo — se um novo tipo de erro
for adicionado e esquecido ali, o build quebra.

**Cliente genérico.** `request<TResponse>(path)` deixa quem chama declarar o
formato esperado, então nenhum `any` circula pela aplicação:

```ts
export function fetchUser(login: string): Promise<GitHubUser> {
  return request<GitHubUser>(`/users/${encodeURIComponent(login)}`)
}
```

**Flags estritas ligadas.** `noUncheckedIndexedAccess` obriga a tratar
`array[0]` como possivelmente `undefined`, e `exactOptionalPropertyTypes` impede
passar `undefined` onde a propriedade é apenas opcional.

### Outras decisões

- **`Promise.all` para perfil e repositórios**: as duas chamadas são
  independentes, então rodam em paralelo em vez de em sequência.
- **`AbortController` no hook de busca**: sem isso, uma resposta lenta de uma
  busca antiga poderia sobrescrever o resultado de uma busca mais recente.
- **Estado da busca na URL**: em vez de `localStorage`, o login vai para a query
  string, o que torna o resultado um link compartilhável e faz o botão voltar do
  navegador funcionar de graça.

## Testes

53 testes, com o `fetch` global mockado — nenhum teste toca a rede:

- **Cliente da API** (`github.test.ts`): validação de login, sucesso, 404,
  limite de requisições, falha de rede e status inesperado
- **Funções puras** (`lib.test.ts`): agregação de linguagens, filtros,
  ordenação, formatação de números e datas relativas
- **Interface** (`App.test.tsx`): busca, filtros, ordenação, sincronização com a
  URL e cada estado de erro renderizado

```bash
npm test
```

## Licença

MIT — veja [LICENSE](LICENSE).
