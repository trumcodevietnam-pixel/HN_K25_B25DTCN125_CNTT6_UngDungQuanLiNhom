// Nếu đã login rồi thì không cho vào trang login nữa
if (localStorage.getItem("currentUser")) {
  window.location.href = "index.html";
}

function login(event) {
  if (event) event.preventDefault();

  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const emailError = document.getElementById("error-email");
  const passwordError = document.getElementById("error-password");
  const generalError = document.getElementById("error-general");

  // Reset UI
  emailInput.classList.remove("error");
  passwordInput.classList.remove("error");
  emailError.innerText = "";
  passwordError.innerText = "";
  generalError.innerText = "";

  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();

  if (!email || !password) {
    generalError.innerText = "Vui lòng điền đầy đủ thông tin";
    return;
  }

  const users = JSON.parse(localStorage.getItem("users")) || [];
  const user = users.find((u) => u.email === email && u.password === password);

  if (user) {
    localStorage.setItem("currentUser", JSON.stringify(user));
    alert("Đăng nhập thành công!");
    window.location.href = "index.html";
  } else {
    generalError.innerText = "Email hoặc mật khẩu không chính xác!";
    emailInput.classList.add("error");
    passwordInput.classList.add("error");
  }
}
