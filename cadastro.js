function cadastrar() {
    const user = document.getElementById("novoUsuario").value;
    const pass = document.getElementById("novaSenha").value;
    const tipo = document.getElementById("tipo").value;

    if (!user || !pass) {
        alert("Preencha tudo!");
        return;
    }

    let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];

    // Verificar se já existe
    const existe = usuarios.find(u => u.user === user);

    if (existe) {
        alert("Usuário já existe!");
        return;
    }

    usuarios.push({ user, pass, tipo });

    localStorage.setItem("usuarios", JSON.stringify(usuarios));

    alert("Cadastro realizado!");
    window.location.href = "login.html";
}