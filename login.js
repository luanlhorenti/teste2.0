function login() {
    const user = document.getElementById("usuario").value;
    const pass = document.getElementById("senha").value;

    let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];

    const encontrado = usuarios.find(u => u.user === user && u.pass === pass);

    if (encontrado) {
        localStorage.setItem("tipo", encontrado.tipo);
        localStorage.setItem("usuarioLogado", user);
        window.location.href = "index.html";
    } else {
        alert("Usuário ou senha incorretos!");
    }
}