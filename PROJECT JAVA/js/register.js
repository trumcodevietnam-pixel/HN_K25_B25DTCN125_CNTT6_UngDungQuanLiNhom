function register(event) {
  // 0. CHẶN LOAD TRANG (Rất quan trọng)
  if (event) event.preventDefault();

  // 1. Lấy các THẺ input
  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const confirmInput = document.getElementById("confirm");

  // 2. Lấy GIÁ TRỊ từ input
  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();
  const confirm = confirmInput.value.trim();

  // 3. Lấy các thẻ hiển thị thông báo lỗi
  const nameError = document.getElementById("error-name");
  const emailError = document.getElementById("error-email");
  const passwordError = document.getElementById("error-password");
  const confirmError = document.getElementById("error-confirm");

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  let isValid = true;

  // Reset trạng thái lỗi cũ
  [nameInput, emailInput, passwordInput, confirmInput].forEach((el) =>
    el.classList.remove("input-error"),
  );
  [nameError, emailError, passwordError, confirmError].forEach(
    (el) => (el.innerText = ""),
  );

  // --- Kiểm tra Họ và tên ---
  if (name === "") {
    nameError.innerText = "Họ và tên không được để trống";
    nameInput.classList.add("input-error");
    isValid = false;
  }

  // --- Kiểm tra Email ---
  let users = JSON.parse(localStorage.getItem("users")) || [];
  const existed = users.find((u) => u.email === email);

  if (email === "") {
    emailError.innerText = "Email không được để trống";
    emailInput.classList.add("input-error");
    isValid = false;
  } else if (!emailRegex.test(email)) {
    emailError.innerText = "Email không đúng định dạng";
    emailInput.classList.add("input-error");
    isValid = false;
  } else if (existed) {
    emailError.innerText = "Email đã tồn tại trên hệ thống";
    emailInput.classList.add("input-error");
    isValid = false;
  }

  // --- Kiểm tra Mật khẩu ---
  if (password === "") {
    passwordError.innerText = "Mật khẩu không được để trống";
    passwordInput.classList.add("input-error");
    isValid = false;
  } else if (password.length < 8) {
    passwordError.innerText = "Mật khẩu tối thiểu 8 ký tự";
    passwordInput.classList.add("input-error");
    isValid = false;
  }

  // --- Kiểm tra Xác nhận mật khẩu ---
  if (confirm === "") {
    confirmError.innerText = "Vui lòng xác nhận mật khẩu";
    confirmInput.classList.add("input-error");
    isValid = false;
  } else if (confirm !== password) {
    confirmError.innerText = "Mật khẩu không trùng khớp";
    confirmInput.classList.add("input-error");
    isValid = false;
  }

  if (!isValid) return;

  // --- 4. LƯU THÔNG TIN ---
  const newId = users.length > 0 ? Math.max(...users.map((u) => u.id)) + 1 : 1;
  const newUser = { id: newId, fullName: name, email, password };

  users.push(newUser);
  localStorage.setItem("users", JSON.stringify(users));
  localStorage.setItem("currentUser", JSON.stringify(newUser));

  alert("Đăng ký thành công!");
  // CHUYỂN HƯỚNG: Vì register.html nằm trong thư mục pages, index.html cũng ở đó
  window.location.href = "index.html";
}
