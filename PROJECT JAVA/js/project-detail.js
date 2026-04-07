// ===== 1. LẤY PROJECT ID TỪ URL =====
let currentProjectId =
  new URLSearchParams(window.location.search).get("id") || "1";
let taskToDeleteId = null;
let editingTaskId = null;

// ===== 2. LẤY DỮ LIỆU TỪ LOCAL STORAGE =====
let allTasks = JSON.parse(localStorage.getItem("tasks")) || [];
let users = JSON.parse(localStorage.getItem("users")) || [];
let currentUser = JSON.parse(localStorage.getItem("currentUser"));

// ===== 3. LOAD DANH SÁCH NGƯỜI PHỤ TRÁCH (Hiện tên thay vì Gmail) =====
function loadAssignees() {
  const select = document.getElementById("taskOwner");
  if (!select) return;
  select.innerHTML = '<option value="">Chọn người phụ trách</option>';

  users.forEach((user) => {
    const option = document.createElement("option");
    option.value = String(user.id);
    // Ưu tiên hiện FullName -> Username -> Email
    option.textContent = user.fullName || user.username || user.email;
    select.appendChild(option);
  });

  // Tự động chọn người đang đăng nhập nếu là thêm mới
  if (currentUser && !editingTaskId) {
    select.value = String(currentUser.id);
  }
}

// ===== 4. HIỂN THỊ THÔNG TIN DỰ ÁN KHI LOAD TRANG =====
document.addEventListener("DOMContentLoaded", () => {
  const projects = JSON.parse(localStorage.getItem("projects")) || [];
  const project = projects.find(
    (p) => String(p.id) === String(currentProjectId),
  );

  if (project) {
    document.getElementById("pj-name").innerText = project.projectName;
    document.getElementById("pj-desc").innerText = project.description;
  }
  renderTasks();
});

// ===== 5. MODAL CONTROL (Reset form và ẩn lỗi) =====
function toggleTaskModal(show) {
  const modal = document.getElementById("taskModal");
  modal.style.display = show ? "flex" : "none";

  const nameError = document.getElementById("taskNameError");
  const nameInput = document.getElementById("taskName");

  if (show) {
    loadAssignees();
    if (!editingTaskId) {
      document.getElementById("modalTitle").innerText = "Thêm nhiệm vụ mới";
      document.getElementById("taskName").value = "";
      document.getElementById("taskType").value = "";
      document.getElementById("taskStart").value = "";
      document.getElementById("taskDeadline").value = "";
      document.getElementById("taskPriority").value = "";
      document.getElementById("taskStatus").value = "";
    }
  } else {
    editingTaskId = null;
    if (nameInput) nameInput.style.borderColor = "#cbd5e1";
    if (nameError) nameError.style.display = "none";
  }
}

// ===== 6. LƯU NHIỆM VỤ (Validation & Fix lỗi trùng tên) =====
function saveTask() {
  const nameInput = document.getElementById("taskName");
  const nameError = document.getElementById("taskNameError");
  const name = nameInput.value.trim();
  const ownerId = document.getElementById("taskOwner").value;
  const type = document.getElementById("taskType").value;
  const start = document.getElementById("taskStart").value;
  const deadline = document.getElementById("taskDeadline").value;
  const priority = document.getElementById("taskPriority").value;
  const status = document.getElementById("taskStatus").value;

  // Kiểm tra dữ liệu trống
  if (
    !name ||
    !ownerId ||
    !type ||
    !start ||
    !deadline ||
    !priority ||
    !status
  ) {
    alert("Vui lòng nhập đầy đủ các trường thông tin!");
    return;
  }

  // Kiểm tra trùng tên trong cùng một dự án (Bỏ qua chính nó khi sửa)
  const isDuplicate = allTasks.some(
    (t) =>
      String(t.projectId) === String(currentProjectId) &&
      t.name.toLowerCase() === name.toLowerCase() &&
      t.id !== editingTaskId,
  );

  if (isDuplicate) {
    nameInput.style.borderColor = "#ef4444";
    if (nameError) nameError.style.display = "block";
    return;
  }

  const ownerUser = users.find((u) => String(u.id) === String(ownerId));
  const ownerName = ownerUser
    ? ownerUser.fullName || ownerUser.username
    : "Không rõ";

  if (editingTaskId) {
    // Cập nhật
    const index = allTasks.findIndex((t) => t.id === editingTaskId);
    allTasks[index] = {
      ...allTasks[index],
      name,
      owner: ownerName,
      ownerId,
      type,
      start,
      deadline,
      priority,
      status,
    };
  } else {
    // Thêm mới
    const newTask = {
      id: Date.now(),
      projectId: currentProjectId,
      name,
      owner: ownerName,
      ownerId,
      type,
      start,
      deadline,
      priority,
      status,
    };
    allTasks.push(newTask);
  }

  localStorage.setItem("tasks", JSON.stringify(allTasks));
  toggleTaskModal(false);
  renderTasks();
}

// ===== 7. SỬA & XÓA NHIỆM VỤ =====
function editTask(id) {
  const task = allTasks.find((t) => t.id === id);
  if (!task) return;
  editingTaskId = id;
  toggleTaskModal(true);
  document.getElementById("modalTitle").innerText = "Chỉnh sửa nhiệm vụ";
  document.getElementById("taskName").value = task.name;
  document.getElementById("taskOwner").value = task.ownerId;
  document.getElementById("taskType").value = task.type;
  document.getElementById("taskStart").value = task.start;
  document.getElementById("taskDeadline").value = task.deadline;
  document.getElementById("taskPriority").value = task.priority;
  document.getElementById("taskStatus").value = task.status;
}

function deleteTask(id) {
  if (confirm("Bạn có chắc chắn muốn xóa nhiệm vụ này?")) {
    allTasks = allTasks.filter((t) => t.id !== id);
    localStorage.setItem("tasks", JSON.stringify(allTasks));
    renderTasks();
  }
}

// ===== 8. RENDER NHIỆM VỤ RA BẢNG =====
function renderTasks() {
  const container = document.getElementById("task-list");
  if (!container) return;

  const projectTasks = allTasks.filter(
    (t) => String(t.projectId) === String(currentProjectId),
  );

  const groups = [
    { key: "todo", label: "▼ To do" },
    { key: "inprogress", label: "▼ In Progress" },
    { key: "pending", label: "▶ Pending" },
    { key: "done", label: "▶ Done" },
  ];

  let html = "";
  groups.forEach((group) => {
    html += `<tr class="group-header"><td colspan="7">${group.label}</td></tr>`;
    const tasks = projectTasks.filter((t) => t.type === group.key);

    if (tasks.length === 0) {
      html += `<tr><td colspan="7" style="padding:10px;color:#999;font-style:italic;">Chưa có nhiệm vụ</td></tr>`;
    }

    tasks.forEach((task) => {
      html += `
            <tr>
                <td style="text-align:left;padding-left:20px; font-weight:500;">${task.name}</td>
                <td>${task.owner}</td>
                <td><span class="badge ${getPriorityClass(task.priority)}">${task.priority}</span></td>
                <td style="color: #3b82f6;">${formatDate(task.start)}</td>
                <td style="color: #3b82f6;">${formatDate(task.deadline)}</td>
                <td><span class="badge ${getStatusClass(task.status)}">${task.status}</span></td>
                <td>
                    <button class="btn-edit-text" onclick="editTask(${task.id})">Sửa</button>
                    <button class="btn-delete-text" onclick="deleteTask(${task.id})">Xóa</button>
                </td>
            </tr>`;
    });
  });
  container.innerHTML = html;
}

// ===== 9. HELPERS =====
function getPriorityClass(p) {
  if (p === "Thấp") return "bg-low";
  if (p === "Trung bình") return "bg-medium";
  if (p === "Cao") return "bg-high";
  return "";
}

function getStatusClass(s) {
  if (s === "Đúng tiến độ") return "status-done";
  if (s === "Có rủi ro") return "status-risk";
  if (s === "Trễ hạn") return "status-late";
  return "";
}

function formatDate(dateStr) {
  if (!dateStr) return "--";
  const d = new Date(dateStr);
  return `${String(d.getMonth() + 1).padStart(2, "0")} - ${String(d.getDate()).padStart(2, "0")}`;
}

function toggleMemberModal(show) {
  alert("Hệ thống: Đang mở Modal thêm thành viên!");
}
