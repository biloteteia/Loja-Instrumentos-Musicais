# Loja de Instrumentos Musicais (API REST)

Atividade Final da disciplina **Desenvolvimento WEB (Back-End)** (UEPB CAMPUS V — Prof. Dr. Gabriel de Sá).  
Análise e Desenvolvimento de Sistemas (ADS) - P3

## Tema
**Loja de Instrumentos Musicais**  
![GET instrumentos](/prints-thunderclient/print-frontend.png)  

- Recurso principal: `/instrumentos`
- Arquivo de dados: `data/instrumentos.json`
- Campos padrão: `id`, `nome`, `preco`
- Campos específicos do tema: `categoria` e `marca`
- Categorias válidas: `Cordas`, `Teclas`, `Percussão`, `Sopro`, `Eletrônicos`

## Integrantes do Grupo

- Victor Adriel Venancio de Souza - Matrícula: `2025206510118` - Email: `v.adriel@aluno.uepb.edu.br`

## Como rodar o servidor

```bash
npm install
npm start
```

- Frontend (com abas **Instrumentos**, **Cadastro** e **Login**): `http://localhost:3000`
- Informações da API em JSON: `http://localhost:3000/api`

## Rotas e Middlewares

Middlewares globais (aplicados em todas as rotas): `cors`, `express.json()` e log global no terminal exibindo o nome do projeto (`Loja de Instrumentos Musicais`), horário, método e rota.

| Rota | Middleware(s) | Erro / Bloqueio | Sucesso |
| --- | --- | --- | --- |
| `GET /instrumentos` | `verificarArquivo` | `500` se o JSON não existir | `200` |
| `GET /instrumentos/:id` | `validarId` | `400` se ID não numérico / `404` se não existir | `200` |
| `POST /instrumentos` | `validarInstrumento`, `validarCategoria` | `400` se dados ou categoria/marca inválidos | `201` |
| `PUT /instrumentos/:id` | `validarId`, `validarInstrumento`, `validarCategoria` | `400` / `404` | `200` |
| `DELETE /instrumentos/:id` | `validarId` | `400` / `404` | `200` |
| `POST /usuarios` | `validarUsuario` | `400` se inválido / `409` se e-mail duplicado | `201` |
| `POST /login` | `validarLogin` | `400` se faltar campo / `401` se incorreto | `200` |

## Prints de Testes

1. **GET `/instrumentos` (200)**  
![GET instrumentos](/prints-thunderclient/GETinstrumentos-200.png)  

2. **GET `/instrumentos/1` (200)**  
![GET instrumentos/1](/prints-thunderclient/GETinstrumentos.1-200.png)  

3. **GET `/instrumentos/abc` (400 — `validarId`)**  
![GET instrumentos/abc](/prints-thunderclient/GETinstrumentos.abc-400.png)  

4. **POST `/instrumentos` (201)**  
![POST instrumentos](/prints-thunderclient/POSTinstrumentos-201.png)  

5. **POST `/instrumentos` com categoria inválida (400 — `validarCategoria`)**  
![POST instrumentos](/prints-thunderclient/POSTinstrumentos-400.png)  

6. **PUT `/instrumentos/1` (200)**  
![PUT instrumentos](/prints-thunderclient/PUTinstrumentos.1-200.png)  

7. **DELETE `/instrumentos/5` (200)**  
![DELETE instrumentos/5](/prints-thunderclient/DELETEinstrumentos.5-200.png)  

8. **POST `/usuarios` (201 — dados de um integrante)**  
![POST usuarios](/prints-thunderclient/POSTusuarios-201.png)  

9. **POST `/usuarios` sem `@` ou campo vazio (400 — `validarUsuario`)**  
![POST usuarios](/prints-thunderclient/POSTusuarios-400.png)  

10. **POST `/login` (200 — dados de um integrante)**  
![POST login](/prints-thunderclient/POSTlogin-200.png)  

11. **POST `/login` com senha errada (401)**  
![POST login](/prints-thunderclient/POSTlogin-401.png)  

12. **Terminal exibindo o log global com `[Loja de Instrumentos Musicais]`**  
![Log Global](/prints-thunderclient/logGlobal.png)  
