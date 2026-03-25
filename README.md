# 📦 Gerenciador de Entregas com Firebase

Um sistema profissional de gerenciamento de entregas com autenticação de usuários, banco de dados na nuvem (Firebase) e interface moderna.

## ✨ Características

✅ **Autenticação Firebase**
- Login e cadastro de usuários
- Email e senha seguros
- Diferentes tipos de usuários (Admin e Entregador)

✅ **Gerenciamento de Clientes**
- Cadastro de clientes com dados completos
- Múltiplos endereços por cliente
- Telefone de contato
- Lista visual com cards

✅ **Gerenciamento de Entregas**
- Criar, editar e deletar entregas
- Associar entregas a clientes e endereços
- Marcar entregas como entregue/pendente
- Filtrar por status
- Informações de pagamento (À vista/A prazo)

✅ **Interface Moderna**
- Design responsivo (funciona em mobile e desktop)
- Navegação por abas
- Mensagens visuais de sucesso/erro
- Animações suaves
- Dark mode ready

✅ **Banco de Dados na Nuvem**
- Firebase Firestore para persistência
- Dados sincronizados em tempo real
- Segurança com autenticação por usuário

## 🚀 Como Começar

### 1️⃣ Configurar Firebase (Essencial!)

Siga o guia detalhado em **FIREBASE_SETUP.md** para:
- Criar projeto Firebase
- Ativar Autenticação
- Criar Firestore Database
- Copiar credenciais

### 2️⃣ Abrir a Aplicação

Após configurar o Firebase:

```bash
# Abra este arquivo no navegador
login-firebase.html
```

### 3️⃣ Criar Primeira Conta

1. Clique em "Criar conta"
2. Preencha os dados:
   - **Email:** seu-email@gmail.com
   - **Senha:** mínimo 6 caracteres
   - **Nome:** Seu Nome
   - **Tipo:** Admin (para acesso completo)
3. Clique **"Criar Conta"**

### 4️⃣ Usar o Dashboard

Após login, você terá acesso a:

**Tab "Entregas":**
- Adicionar novo cliente/endereço
- Ver lista de entregas
- Marcar como entregue
- Filtrar por status

**Tab "Clientes":**
- Cadastrar novo cliente
- Adicionar múltiplos endereços
- Ver lista de clientes
- Deletar clientes

## 📁 Arquivos da Projeto

```
teste/
├── login-firebase.html          # Página de autenticação
├── index-firebase.html          # Dashboard principal
├── firebase-config.js           # ⚠️ EDITE COM SUAS CREDENCIAIS
├── auth.js                      # Lógica de autenticação
├── firebase-dashboard.js        # Lógica do dashboard
├── style.css                    # Estilos globais
├── style-auth.css              # Estilos da autenticação
├── style-dashboard.css         # Estilos do dashboard
├── FIREBASE_SETUP.md           # Guia de configuração Firebase
└── README.md                   # Este arquivo
```

## 🔧 Configuração Firebase

O passo mais importante é adicionar suas credenciais Firebase.

**Arquivo:** `firebase-config.js`

```javascript
const firebaseConfig = {
    apiKey: "AIzaSyDEMO-firebase-config-key",  // ← ALTERE ISSO
    authDomain: "seu-projeto.firebaseapp.com", // ← ALTERE ISSO
    projectId: "seu-projeto-id",               // ← ALTERE ISSO
    storageBucket: "seu-projeto.appspot.com",  // ← ALTERE ISSO
    messagingSenderId: "123456789",            // ← ALTERE ISSO
    appId: "1:123456789:web:abcdef123456"     // ← ALTERE ISSO
};
```

Veja **FIREBASE_SETUP.md** para instruções detalhadas.

## 📊 Estrutura de Dados Firestore

```javascript
// Cada usuário tem sua própria coleção
/usuarios/{userID}
  ├── nome: "João Silva"
  ├── email: "joao@email.com"
  ├── tipo: "admin"
  ├── dataCadastro: "2026-03-24T..."
  │
  ├── /clientes/{clienteID}
  │   ├── nome: "Cliente X"
  │   ├── telefone: "(11) 99999-9999"
  │   ├── enderecos: [
  │   │   { rua, numero, cidade, cep }
  │   │]
  │   └── dataCadastro: "2026-03-24T..."
  │
  └── /entregas/{entregaID}
      ├── cliente: "Cliente X"
      ├── endereco: "Rua X, 123"
      ├── valor: 150.50
      ├── pagamento: "À vista"
      ├── entregue: false
      └── dataCriacao: "2026-03-24T..."
```

## 🔐 Tipos de Usuário

### Admin
- ✅ Criar entregas
- ✅ Deletar entregas
- ✅ Marcar como entregue
- ✅ Gerenciar clientes
- ✅ Ver todas as entregas

### Entregador
- ✅ Ver entregas
- ✅ Marcar como entregue
- ❌ Criar entregas
- ❌ Deletar entregas
- ❌ Criar clientes

## 🎨 Design e Responsividade

A aplicação é totalmente responsiva:
- **Desktop:** Layout otimizado com colunas
- **Tablet:** Ajustes para telas médias
- **Mobile:** Single column com navegação sensível

## ⚡ Performance

- **Lazy Loading:** Dados carregados sob demanda
- **Real-time Sync:** Firestore sincroniza mudanças em tempo real
- **Optimistic Updates:** Interface responde imediatamente
- **Error Recovery:** Tratamento automático de erros

## 🐛 Troubleshooting

### Erro: "Esta página requer Internet"
- Conecte à Internet
- Verifique firebaseconfig.js

### Login não funciona
- Verifique Firebase Auth ativado
- Verifique as credenciais

### Dados não salvam
- Verifique Firestore criado
- Verifique regras de segurança
- Abra Console (F12) procure erros

### Página em branco
- Limpe cache (Ctrl+Shift+Del)
- Recarregue (Ctrl+R)
- Abra Console (F12) procure erros

## 📚 Documentação Oficial

- Firebase: https://firebase.google.com/docs
- Firestore: https://firebase.google.com/docs/firestore
- Authentication: https://firebase.google.com/docs/auth

## 🚀 Próximos Passos

Ideias para expandir:

- [ ] Upload de comprovante de entrega (foto)
- [ ] Integração com Google Maps
- [ ] Relatórios e gráficos
- [ ] Notificações via email
- [ ] API de pagamento integrada
- [ ] Reset de senha
- [ ] Edição de clientes
- [ ] Histórico de entregas

## 💡 Dicas

1. **Teste com múltiplas contas** para simular diversos usuários
2. **Use dados reais** para testar melhor
3. **Monitore Firestore Console** pra ver estrutura de dados
4. **Abra DevTools (F12)** para debugar

## 📝 Licença

Este projeto é educacional e pode ser usado livremente.

## 🤝 Suporte

Se tiver problemas:
1. Verifique FIREBASE_SETUP.md
2. Veja Console do navegador (F12)
3. Verifique Firestore Console

---

**Desenvolvido com ❤️ para aprendizado web profissional**

**Última atualização:** 24 de Março de 2026
