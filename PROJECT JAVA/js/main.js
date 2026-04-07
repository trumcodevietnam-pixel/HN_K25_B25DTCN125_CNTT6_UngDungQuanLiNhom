// --- 1. BIẾN TOÀN CỤC ---
let projectIdToDelete = null;
let editId = null;
let filteredData = [];
let currentPage = 1;
const rowsPerPage = 5;

// --- 2. LẤY USER AN TOÀN ---
function getSafeUser() {
  try {
    const user = localStorage.getItem("currentUser");
    return user ? JSON.parse(user) : { id: 1 };
  } catch (e) {
    return { id: 1 };
  }
}
const currentUser = getSafeUser();

// --- 3. KHỞI TẠO DỮ LIỆU "BẤT TỬ" ---
function getInitialProjects() {
  try {
    const rawData = localStorage.getItem("projects");
    // Nếu kho rỗng hoặc dữ liệu lỗi (không phải JSON chuẩn)
    if (!rawData || rawData === "undefined" || rawData === "null") {
      return resetToDefault();
    }
    const parsed = JSON.parse(rawData);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : resetToDefault();
  } catch (e) {
    console.error("Phát hiện lỗi dữ liệu, đang tự động sửa lỗi...");
    return resetToDefault();
  }
}

function resetToDefault() {
  const defaultData = [
    {
      id: 1,
      projectName: "Xây dựng website thương mại điện tử",
      description: "Dự án mẫu cho người mới bắt đầu",
      members: [{ userId: currentUser.id, role: "Project owner" }],
    },
    {
      id: 2,
      projectName: "Phát triển ứng dụng di động",
      description: "Ứng dụng đặt đồ ăn trực tuyến",
      members: [{ userId: currentUser.id, role: "Project owner" }],
    },
  ];
  localStorage.setItem("projects", JSON.stringify(defaultData));
  return defaultData;
}

let projects = getInitialProjects();

// --- 4. HIỂN THỊ BẢNG ---
function renderTable() {
  const tbody = document.getElementById("project-table-body");
  if (!tbody) return;

  // Lọc theo Project Owner
  const myProjects = projects.filter(
    (p) =>
      p.members &&
      p.members.some(
        (m) =>
          String(m.userId) === String(currentUser.id) &&
          m.role === "Project owner",
      ),
  );

  // Lọc tìm kiếm
  const searchVal = document.getElementById("searchInput").value.toLowerCase();
  filteredData = myProjects.filter((p) =>
    p.projectName.toLowerCase().includes(searchVal),
  );

  const start = (currentPage - 1) * rowsPerPage;
  const pagedData = filteredData.slice(start, start + rowsPerPage);

  tbody.innerHTML = pagedData
    .map(
      (item) => `
        <tr>
            <td>${item.id}</td>
            <td>${item.projectName}</td>
            <td style="text-align: center">
                <button class="btn-sm btn-yellow" onclick="editProject(${item.id})">Sửa</button>
                <button class="btn-sm btn-red" onclick="deleteProject(${item.id})">Xóa</button>
                <button class="btn-sm btn-blue" onclick="viewDetail(${item.id})">Chi tiết</button>
            </td>
        </tr>
    `,
    )
    .join("");
  renderPagination();
}

// --- 5. LƯU DỰ ÁN ---
function saveProject() {
  const nameInp = document.getElementById("newProjectName");
  const descInp = document.getElementById("projectDesc");
  const nameErr = document.getElementById("nameError");
  const descErr = document.getElementById("descError");

  const nameVal = nameInp.value.trim();
  const descVal = descInp.value.trim();
  let isValid = true;

  if (nameVal.length < 5) {
    nameErr.innerText =
      nameVal === "" ? "Tên không được để trống" : "Tên phải >= 5 ký tự";
    nameErr.style.display = "block";
    nameInp.classList.add("input-error");
    isValid = false;
  }

  if (descVal.length < 10) {
    descErr.innerText =
      descVal === "" ? "Mô tả không được để trống" : "Mô tả phải >= 10 ký tự";
    descErr.style.display = "block";
    descInp.classList.add("input-error");
    isValid = false;
  }

  if (!isValid) return;

  // Check trùng tên
  const isDup = projects.some(
    (p) =>
      p.projectName.toLowerCase() === nameVal.toLowerCase() && p.id !== editId,
  );
  if (isDup) {
    nameErr.innerText = "Tên dự án đã tồn tại!";
    nameErr.style.display = "block";
    return;
  }

  if (editId) {
    const idx = projects.findIndex((p) => p.id === editId);
    projects[idx].projectName = nameVal;
    projects[idx].description = descVal;
    editId = null;
  } else {
    const newId =
      projects.length > 0 ? Math.max(...projects.map((p) => p.id)) + 1 : 1;
    projects.push({
      id: newId,
      projectName: nameVal,
      description: descVal,
      members: [{ userId: currentUser.id, role: "Project owner" }],
    });
  }

  localStorage.setItem("projects", JSON.stringify(projects));
  closeModal();
  renderTable();
}

// --- 6. CÁC HÀM PHỤ TRỢ ---
function openModal() {
  document.getElementById("projectModal").style.display = "flex";
  document.getElementById("newProjectName").value = "";
  document.getElementById("projectDesc").value = "";
  document.getElementById("nameError").style.display = "none";
  document.getElementById("descError").style.display = "none";
}

function closeModal() {
  document.getElementById("projectModal").style.display = "none";
  editId = null;
}

function editProject(id) {
  editId = id;
  const p = projects.find((item) => item.id === id);
  if (p) {
    openModal();
    document.getElementById("newProjectName").value = p.projectName;
    document.getElementById("projectDesc").value = p.description;
    document.querySelector(".modal-header h3").innerText = "Sửa dự án";
  }
}

function deleteProject(id) {
  projectIdToDelete = id;
  document.getElementById("deleteConfirmModal").style.display = "flex";
  document.getElementById("confirmDeleteBtn").onclick = () => {
    projects = projects.filter((p) => p.id !== projectIdToDelete);
    localStorage.setItem("projects", JSON.stringify(projects));
    closeDeleteModal();
    renderTable();
  };
}

function closeDeleteModal() {
  document.getElementById("deleteConfirmModal").style.display = "none";
}

function handleSearch() {
  currentPage = 1;
  renderTable();
}

function changePage(dir) {
  /* Phân trang logic */
}

function goToPage(p) {
  currentPage = p;
  renderTable();
}

function renderPagination() {
  const wrap = document.getElementById("paginationWrapper");
  if (!wrap) return;
  const total = Math.ceil(filteredData.length / rowsPerPage);
  let html = "";
  for (let i = 1; i <= total; i++) {
    html += `<button class="page-btn ${i === currentPage ? "active" : ""}" onclick="goToPage(${i})">${i}</button>`;
  }
  wrap.innerHTML = html;
}

function logout() {
  localStorage.removeItem("currentUser");
  window.location.replace("login.html");
}

function viewDetail(id) {
  window.location.href = `project-detail.html?id=${id}`;
}

// KHỞI CHẠY
document.addEventListener("DOMContentLoaded", () => {
  if (!localStorage.getItem("currentUser")) {
    window.location.replace("login.html");
  } else {
    renderTable();
  }
});
