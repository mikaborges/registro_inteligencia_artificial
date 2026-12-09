# Registro de usos de IA

## Executar os testes unitários

Use Node.js 22.12 ou superior e npm. Os testes simulam o banco no backend e a API no frontend, portanto podem rodar com os serviços e os contêineres desligados.

No PowerShell, a partir da raiz do projeto:

```powershell
cd .\backend-casos-ia
npm.cmd ci
npx.cmd prisma generate --config prisma7.config.ts
npm.cmd test
```

Para testar o frontend, abra outro terminal na raiz do projeto:

```powershell
cd .\frontend-casos-ia
npm.cmd ci
npm.cmd test
```

Execute `npm.cmd run test:watch` na pasta do backend ou do frontend para repetir os testes conforme você salva alterações. Em macOS e Linux, use `npm` e `npx`, sem o sufixo `.cmd`.
