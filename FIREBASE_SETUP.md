# 🚀 Guia de Configuração - Firebase

## 📋 Índice Rápido
1. [Criar Projeto Firebase](#criar-projeto-firebase)
2. [Configurar Autenticação](#configurar-autenticação)
3. [Configurar Firestore](#configurar-firestore)
4. [Adicionar Credenciais](#adicionar-credenciais)
5. [Usar a Aplicação](#usar-a-aplicação)

---

## ✨ Criar Projeto Firebase

1. **Acesse o Console Firebase:**
   - Visite https://console.firebase.google.com
   - Faça login com sua conta Google

2. **Crie um novo projeto:**
   - Clique em **"Criar projeto"**
   - Digite um nome: `entregas-app`
   - Desmarque "Google Analytics" (opcional)
   - Clique em **"Criar"**

3. **Aguarde a criação** (leva alguns segundos)

---

## 🔐 Configurar Autenticação

1. **No menu esquerdo, clique em "Authentication"**

2. **Vá para a aba "Sign-in method"**

3. **Ative "Email/Password":**
   - Clique em "Email/Password"
   - Ative o toggle
   - Deixe "Email link (passwordless sign-in)" desativado
   - Clique **"Salvar"**

---

## 📊 Configurar Firestore

1. **No menu esquerdo, clique em "Firestore Database"**

2. **Clique em "Criar banco de dados"**

3. **Configure:**
   - Selecione região: **São Paulo (us-south1)** para melhor latência
   - Clique **"Próximo"**

4. **Modo de segurança:**
   - Selecione **"Começar no modo de teste"**
   - Clique **"Criar"**

5. **Aguarde a criação** e vá para **"Regras"**

6. **Cole as seguintes regras:**

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Cada usuário pode acessar apenas seus próprios dados
    match /usuarios/{userid}/clientes/{document=**} {
      allow read, write: if request.auth.uid == userid;
    }
    
    match /usuarios/{userid}/entregas/{document=**} {
      allow read, write: if request.auth.uid == userid;
    }
    
    match /usuarios/{userid} {
      allow read, write: if request.auth.uid == userid;
    }
  }
}
```

7. **Clique "Publicar"**

---

## 🔑 Adicionar Credenciais

1. **Vá para "Configurações do Projeto":**
   - Clique na engrenagem ⚙️ no canto superior esquerdo
   - Selecione "Configurações do Projeto"

2. **Na seção "Seus apps:", clique no ícone `</>`** para criar um novo app web

3. **Nomeie o app:** `entregas-app`

4. **Copie o config:**
```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...", // Copie cada uma
  authDomain: "seu-projeto.firebaseapp.com",
  projectId: "seu-projeto",
  storageBucket: "seu-projeto.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};
```

5. **Abra o arquivo `firebase-config.js` na pasta `teste`**

6. **Substitua a variável `firebaseConfig` pela sua cópia:**
```javascript
const firebaseConfig = {
    apiKey: "AIzaSyDEMO-firebase-config-key",
    // ... resto do seu config aqui
};
```

---

## 🎯 Usar a Aplicação

### Primeiro Acesso:

1. **Abra `login-firebase.html` no navegador**

2. **Crie uma conta:**
   - Email: `admin@teste.com`
   - Senha: `123456` (mínimo 6 caracteres)
   - Tipo: **Admin**
   - Clique em "Criar Conta"

3. **Você será redirecionado para o dashboard**

### Estrutura de Dados:

```
Firestore
├── usuarios/
│   └── [UID do usuário]/
│       ├── clientes/
│       │   └── [Cliente]
│       │       ├── nome: "João Silva"
│       │       ├── telefone: "(11) 99999-9999"
│       │       ├── enderecos: [
│       │       │   { rua, numero, cidade, cep }
│       │       │]
│       │       └── dataCadastro: "2026-03-24..."
│       │
│       └── entregas/
│           └── [Entrega]
│               ├── cliente: "João Silva"
│               ├── endereco: "Rua X, 123 - São Paulo"
│               ├── valor: 150.50
│               ├── pagamento: "À vista"
│               ├── entregue: false
│               └── dataCriacao: "2026-03-24..."
```

---

## 🛠️ Troubleshooting

### Erro: "Firebaseapp or firestore not defined"
- Verifique se a internet está funcionando
- Recarregue a página

### Erro: "Email já cadastrado"
- Use outro email diferente

### Erro: "Invalid API Key"
- Verifique se copiou corretamente as credenciais do Firebase
- Verifique se o projeto está ativo no Firebase Console

### Dados não aparecem
- Verifique as regras do Firestore
- Verifique se está autenticado
- Abra o Console do Navegador (F12) e procure por erros

---

## 📱 Arquivos Principais

| Arquivo | Descrição |
|---------|-----------|
| `login-firebase.html` | Página de login/cadastro |
| `index-firebase.html` | Dashboard principal |
| `firebase-config.js` | Configuração Firebase |
| `auth.js` | Lógica de autenticação |
| `firebase-dashboard.js` | Lógica do dashboard |
| `style-auth.css` | Estilos de autenticação |
| `style-dashboard.css` | Estilos do dashboard |
| `style.css` | Estilos globais |

---

## ✅ Checklist de Configuração

- [ ] Firebase Console criado
- [ ] Autenticação (Email/Password) ativada
- [ ] Firestore criado no modo de teste
- [ ] Regras do Firestore configuradas
- [ ] Config do Firebase copiado para `firebase-config.js`
- [ ] Página abre em `login-firebase.html`
- [ ] Consegue criar conta
- [ ] Consegue fazer login
- [ ] Consegue criar clientes
- [ ] Consegue criar entregas

---

## 🎓 Próximos Passos

- Adicionar upload de fotos de entregas
- Integrar com Google Maps
- Criar relatórios de vendas
- Conectar com API de pagamento
- Fazer app mobile com React Native

Bom desenvolvimento! 🚀
