# Floricultura - Grupo Daniel, Denilson, Mikelvis, Guilherme

## Integrantes
- Daniel Valentim Dos Santos
- Denilson Valentim Dos Santos
- Mikelvis Valentim Dos Santos
- Guilherme Fernandes Marques

## Como rodar
    npm install
    npm start
Acesse http://localhost:3000

## Rotas e middlewares
Globais: cors, json e log (nome do projeto, horário, método e rota).

| Rota | Middlewares |
|---|---|
| GET /buques | verificarArquivo |
| GET /buques/:id | validarId |
| POST /buques | validarItem, validarBuque (regra do tema) |
| PUT /buques/:id | validarId, validarItem, validarBuque |
| DELETE /buques/:id | validarId |
| POST /usuarios | validarUsuario |
| POST /login | validarLogin |

## Testes para os prints (Thunder Client), salvar em prints/
1. POST /login `{"email":"integrante1@email.com","senha":"teste123"}` -> 200
2. POST /usuarios `{"nome":"Novo","email":"novo@email.com","senha":"teste123"}` -> 201
3. POST /buques `{"nome":"Girassóis","preco":90,"quantidadeFlores":6,"ocasiao":"aniversário"}` -> 201
4. POST /buques `{"nome":"Girassóis","preco":90,"quantidadeFlores":200,"ocasiao":"aniversário"}` -> 400 (middleware do tema)
5. GET /buques/abc -> 400
6. POST /login com senha errada -> 401
7. Terminal mostrando o log com o nome do grupo
