/**
 * EOS - Enterprise Operating System
 * System Admin Module
 */

import { db } from "../db.js";
import { iam } from "./iam.js";

class SystemAdmin {
  constructor() {
    this.container = document.getElementById("admin-section");
    this.activeTab = "org"; // org, titles, employees, audit, forms, recycle
    
    // Form Builder Temporary State
    this.builderFields = [];
    
    this.init();
  }

  init() {
    if (!this.container) return;

    // Set up tab toggling
    this.container.querySelectorAll(".admin-tab").forEach(tabBtn => {
      tabBtn.addEventListener("click", (e) => {
        this.container.querySelectorAll(".admin-tab").forEach(b => b.classList.remove("active"));
        e.target.classList.add("active");
        
        this.activeTab = e.target.getAttribute("data-tab");
        this.renderActivePanel();
      });
    });

    window.addEventListener("eos-role-changed", () => {
      this.render();
    });
  }

  render() {
    // Check permission
    const isAuthorized = iam.getCurrentRoleKey() === "OWNER" || iam.getCurrentRoleKey() === "CEO" || iam.getCurrentRoleKey() === "COO" || iam.hasPermission("org:write") || iam.hasPermission("employee:write");
    
    if (!isAuthorized) {
      this.container.innerHTML = `
        <div class="section-header">
          <div>
            <h2 class="view-title">Quản trị Hệ thống</h2>
            <p class="view-subtitle">Cấu hình cơ cấu tổ chức, phân quyền chức danh, quản lý nhân viên & nhật ký thay đổi</p>
          </div>
        </div>
        <div class="glass" style="padding:48px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:16px;">
          <i data-lucide="shield-alert" style="width:48px; height:48px; color:var(--error);"></i>
          <h3 style="font-size:18px; font-weight:700;">Từ chối truy cập (Access Denied)</h3>
          <p style="font-size:13px; color:var(--text-muted); max-width:400px;">Bạn cần quyền 'OWNER', 'CEO', 'COO' hoặc quyền ghi dữ liệu để truy cập phân hệ Quản trị hệ thống.</p>
        </div>
      `;
      if (typeof lucide !== "undefined") lucide.createIcons();
      return;
    }

    // Restore page structure if it was overwritten by access denied message
    if (!this.container.querySelector(".admin-tab-bar")) {
      location.reload(); // Reload to restore layout structure from html
      return;
    }

    this.renderActivePanel();
  }

  renderActivePanel() {
    // Hide all panels
    this.container.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
    
    const activePanel = document.getElementById(`panel-${this.activeTab}`);
    if (!activePanel) return;
    
    activePanel.classList.add("active");
    activePanel.innerHTML = "";

    if (this.activeTab === "org") {
      this.renderOrgPanel(activePanel);
    } else if (this.activeTab === "titles") {
      this.renderTitlesPanel(activePanel);
    } else if (this.activeTab === "employees") {
      this.renderEmployeesPanel(activePanel);
    } else if (this.activeTab === "audit") {
      this.renderAuditPanel(activePanel);
    } else if (this.activeTab === "forms") {
      this.renderFormsPanel(activePanel);
    } else if (this.activeTab === "recycle") {
      this.renderRecyclePanel(activePanel);
    }

    if (typeof lucide !== "undefined") {
      lucide.createIcons();
    }
  }

  // --- TAB 1: ORG STRUCTURE ---
  renderOrgPanel(panel) {
    panel.innerHTML = `
      <div class="section-header" style="margin-bottom: 16px;">
        <h3 style="font-size:16px; font-weight:600;">Cây cơ cấu Tổ chức</h3>
        <button class="btn btn-primary" id="btn-admin-add-node"><i data-lucide="plus"></i> Thêm bộ phận mới</button>
      </div>
      <div class="glass" style="padding:20px; border-radius:12px; max-height: 500px; overflow-y:auto;">
        <div id="admin-org-tree-list"></div>
      </div>
    `;

    const treeContainer = document.getElementById("admin-org-tree-list");
    
    // Recursive renderer for tree structure list
    const renderNodeRow = (node, depth = 0) => {
      const row = document.createElement("div");
      row.style.cssText = `display:flex; align-items:center; justify-content:space-between; padding:10px 16px; margin-left:${depth * 24}px; border-bottom:1px solid rgba(255,255,255,0.02);`;
      row.innerHTML = `
        <div style="display:flex; align-items:center; gap:8px;">
          <span style="font-size:11px; padding:2px 6px; border-radius:4px; font-weight:600; background:rgba(255,255,255,0.05);">${node.type}</span>
          <span style="font-size:13px; font-weight:600; color:white;">${node.name}</span>
          <span style="font-size:11px; color:var(--text-muted);">(${node.id})</span>
        </div>
        <div style="display:flex; gap:6px;">
          <button class="btn btn-secondary edit-node-btn" data-id="${node.id}" style="height:28px; padding:0 8px; font-size:11px;"><i data-lucide="edit-2" style="width:12px; height:12px;"></i> Sửa</button>
          <button class="btn btn-secondary move-node-btn" data-id="${node.id}" style="height:28px; padding:0 8px; font-size:11px;"><i data-lucide="move" style="width:12px; height:12px;"></i> Di chuyển</button>
          ${node.id !== 'MG' ? `
            <button class="btn btn-danger delete-node-btn" data-id="${node.id}" style="height:28px; padding:0 8px; font-size:11px;"><i data-lucide="trash-2" style="width:12px; height:12px;"></i> Xóa</button>
          ` : ""}
        </div>
      `;
      treeContainer.appendChild(row);
      
      if (node.children) {
        node.children.forEach(c => renderNodeRow(c, depth + 1));
      }
    };

    renderNodeRow(db.data.orgTree);

    // Bind Node Admin operations
    document.getElementById("btn-admin-add-node").addEventListener("click", () => {
      this.openAddNodeDrawer();
    });

    panel.querySelectorAll(".edit-node-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = e.currentTarget.getAttribute("data-id");
        this.openEditNodeDrawer(id);
      });
    });

    panel.querySelectorAll(".move-node-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = e.currentTarget.getAttribute("data-id");
        this.openMoveNodeDrawer(id);
      });
    });

    panel.querySelectorAll(".delete-node-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = e.currentTarget.getAttribute("data-id");
        if (confirm("Bạn có chắc chắn muốn xóa bộ phận này (sẽ đưa vào thùng rác)?")) {
          const success = db.deleteNode(id);
          if (success) {
            alert("Xóa bộ phận thành công!");
            this.renderActivePanel();
          }
        }
      });
    });
  }

  openAddNodeDrawer() {
    const drawer = document.getElementById("detail-drawer");
    const overlay = document.getElementById("detail-drawer-overlay");
    const title = document.getElementById("drawer-title");
    const body = document.getElementById("drawer-body-content");
    
    title.textContent = "Thêm bộ phận mới";
    
    // Compile parent options
    const parentOptions = [];
    const collectParents = (node) => {
      parentOptions.push(`<option value="${node.id}">${node.name} (${node.id})</option>`);
      if (node.children) node.children.forEach(collectParents);
    };
    collectParents(db.data.orgTree);

    // Compile manager options
    const managerOptions = db.data.employees.map(e => `<option value="${e.id}">${e.name} (${e.id})</option>`).join("");

    body.innerHTML = `
      <form id="add-node-form" style="display:flex; flex-direction:column; gap:16px;">
        <div class="form-group">
          <label>Mã Bộ phận (Viết hoa viết liền, vd: DEPT-HR)</label>
          <input type="text" class="form-control" name="id" required>
        </div>
        <div class="form-group">
          <label>Tên Bộ phận</label>
          <input type="text" class="form-control" name="name" required>
        </div>
        <div class="form-group">
          <label>Cấp bậc tổ chức</label>
          <select class="form-control" name="type">
            <option value="BRANCH">Chi nhánh (Branch)</option>
            <option value="FACTORY">Nhà máy (Factory)</option>
            <option value="OFFICE">Văn phòng (Office)</option>
            <option value="DIVISION">Khối (Division)</option>
            <option value="DEPARTMENT">Phòng ban (Department)</option>
            <option value="TEAM">Nhóm (Team)</option>
            <option value="GROUP">Tổ (Group)</option>
          </select>
        </div>
        <div class="form-group">
          <label>Thuộc cấp cha (Parent Node)</label>
          <select class="form-control" name="parentId">
            ${parentOptions.join("")}
          </select>
        </div>
        <div class="form-group">
          <label>Quản lý Bộ phận</label>
          <select class="form-control" name="managerId">
            <option value="">-- Chưa bổ nhiệm --</option>
            ${managerOptions}
          </select>
        </div>
        
        <div style="display:flex; gap:12px; margin-top:20px;">
          <button type="submit" class="btn btn-primary" style="flex:1;">Tạo mới</button>
          <button type="button" class="btn btn-secondary" id="btn-cancel-add-node">Hủy</button>
        </div>
      </form>
    `;

    document.getElementById("btn-cancel-add-node").addEventListener("click", () => {
      drawer.classList.remove("open");
      overlay.style.display = "none";
    });

    document.getElementById("add-node-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const managerId = formData.get("managerId");
      const managerEmp = db.data.employees.find(x => x.id === managerId);
      
      const newNode = {
        id: formData.get("id"),
        name: formData.get("name"),
        type: formData.get("type"),
        managerId: managerId || null,
        managerName: managerEmp ? managerEmp.name : "",
        managerRole: managerEmp ? managerEmp.roleCode : "",
        managerAvatar: managerEmp ? managerEmp.avatar : "",
        headcount: 0,
        progress: 100,
        statusColor: "emerald"
      };

      const success = db.addNode(formData.get("parentId"), newNode);
      if (success) {
        alert("Thêm bộ phận mới thành công!");
        drawer.classList.remove("open");
        overlay.style.display = "none";
        this.renderActivePanel();
      } else {
        alert("Mã bộ phận đã tồn tại hoặc Nút cha không hợp lệ!");
      }
    });

    overlay.style.display = "block";
    drawer.classList.add("open");
  }

  openEditNodeDrawer(id) {
    const drawer = document.getElementById("detail-drawer");
    const overlay = document.getElementById("detail-drawer-overlay");
    const title = document.getElementById("drawer-title");
    const body = document.getElementById("drawer-body-content");
    
    const node = db.findNodeById(db.data.orgTree, id);
    if (!node) return;

    title.textContent = `Chỉnh sửa: ${node.name}`;
    const managerOptions = db.data.employees.map(e => `<option value="${e.id}" ${e.id === node.managerId ? 'selected' : ''}>${e.name} (${e.id})</option>`).join("");

    body.innerHTML = `
      <form id="edit-node-form" style="display:flex; flex-direction:column; gap:16px;">
        <div class="form-group">
          <label>Tên Bộ phận</label>
          <input type="text" class="form-control" name="name" value="${node.name}" required>
        </div>
        <div class="form-group">
          <label>Quản lý Bộ phận</label>
          <select class="form-control" name="managerId">
            <option value="">-- Chưa bổ nhiệm --</option>
            ${managerOptions}
          </select>
        </div>
        
        <div style="display:flex; gap:12px; margin-top:20px;">
          <button type="submit" class="btn btn-primary" style="flex:1;">Lưu thay đổi</button>
          <button type="button" class="btn btn-secondary" id="btn-cancel-edit-node">Hủy</button>
        </div>
      </form>
    `;

    document.getElementById("btn-cancel-edit-node").addEventListener("click", () => {
      drawer.classList.remove("open");
      overlay.style.display = "none";
    });

    document.getElementById("edit-node-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const managerId = formData.get("managerId");
      const managerEmp = db.data.employees.find(x => x.id === managerId);
      
      const updatedFields = {
        name: formData.get("name"),
        managerId: managerId || null,
        managerName: managerEmp ? managerEmp.name : "",
        managerRole: managerEmp ? managerEmp.roleCode : "",
        managerAvatar: managerEmp ? managerEmp.avatar : ""
      };

      db.updateNode(id, updatedFields);
      alert("Cập nhật bộ phận thành công!");
      drawer.classList.remove("open");
      overlay.style.display = "none";
      this.renderActivePanel();
    });

    overlay.style.display = "block";
    drawer.classList.add("open");
  }

  openMoveNodeDrawer(id) {
    const drawer = document.getElementById("detail-drawer");
    const overlay = document.getElementById("detail-drawer-overlay");
    const title = document.getElementById("drawer-title");
    const body = document.getElementById("drawer-body-content");
    
    const node = db.findNodeById(db.data.orgTree, id);
    if (!node) return;

    title.textContent = `Di chuyển bộ phận: ${node.name}`;
    
    // Compile parent options (exclude current node to prevent cycles)
    const parentOptions = [];
    const collectParents = (n) => {
      if (n.id !== id) {
        parentOptions.push(`<option value="${n.id}" ${n.id === node.parentId ? 'selected' : ''}>${n.name} (${n.id})</option>`);
        if (n.children) n.children.forEach(collectParents);
      }
    };
    collectParents(db.data.orgTree);

    body.innerHTML = `
      <form id="move-node-form" style="display:flex; flex-direction:column; gap:16px;">
        <div class="form-group">
          <label>Di chuyển sang trực thuộc cấp cha mới (New Parent)</label>
          <select class="form-control" name="newParentId">
            ${parentOptions.join("")}
          </select>
        </div>
        
        <div style="display:flex; gap:12px; margin-top:20px;">
          <button type="submit" class="btn btn-primary" style="flex:1;">Di chuyển</button>
          <button type="button" class="btn btn-secondary" id="btn-cancel-move-node">Hủy</button>
        </div>
      </form>
    `;

    document.getElementById("btn-cancel-move-node").addEventListener("click", () => {
      drawer.classList.remove("open");
      overlay.style.display = "none";
    });

    document.getElementById("move-node-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const newParentId = formData.get("newParentId");
      
      const success = db.moveNode(id, newParentId);
      if (success) {
        alert("Di chuyển bộ phận thành công!");
        drawer.classList.remove("open");
        overlay.style.display = "none";
        this.renderActivePanel();
      } else {
        alert("Di chuyển thất bại! Không được phép di chuyển vào vòng lặp.");
      }
    });

    overlay.style.display = "block";
    drawer.classList.add("open");
  }

  // --- TAB 2: TITLES & JOB POSITIONS ---
  renderTitlesPanel(panel) {
    const titlesHTML = db.data.titles.map(t => `
      <tr>
        <td>${t.name}</td>
        <td><code>${t.code}</code></td>
        <td>Cấp ${t.hierarchy}</td>
        <td>${t.dataScope}</td>
        <td>
          <button class="btn btn-secondary edit-title-btn" data-id="${t.id}" style="height:26px; padding:0 8px; font-size:10px;">Sửa</button>
          <button class="btn btn-danger delete-title-btn" data-id="${t.id}" style="height:26px; padding:0 8px; font-size:10px;">Xóa</button>
        </td>
      </tr>
    `).join("");

    const positionsHTML = db.data.positions.map(p => `
      <div class="glass" style="padding:16px; border-radius:8px; display:flex; flex-direction:column; justify-content:space-between;">
        <div>
          <div style="font-size:14px; font-weight:700; color:white; margin-bottom:6px;">${p.name}</div>
          <div style="font-size:12px; color:var(--text-muted); margin-bottom:12px;">${p.description}</div>
          <div style="font-size:11px; color:var(--accent-secondary); margin-bottom:4px;">Target KPI: ${p.kpi}</div>
          <div style="font-size:11px; color:var(--text-muted);">Yêu cầu: ${p.skills}</div>
        </div>
        <div style="font-size:10px; color:var(--text-muted); border-top:1px solid var(--border-color); margin-top:12px; padding-top:8px; text-align:right;">
          Báo cáo cho: ${p.managerTitle}
        </div>
      </div>
    `).join("");

    panel.innerHTML = `
      <div style="display:grid; grid-template-columns: 2fr 1fr; gap:24px;">
        <!-- Left: Titles list -->
        <div class="glass" style="padding:20px;">
          <div class="section-header" style="margin-bottom:12px;">
            <h3 style="font-size:15px; font-weight:600;">Danh sách Chức danh & Quyền hạn</h3>
            <button class="btn btn-primary" id="btn-admin-add-title" style="height:32px; font-size:12px;">Thêm chức danh</button>
          </div>
          <div class="admin-table-container">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Tên chức danh</th>
                  <th>Mã định danh</th>
                  <th>Phân cấp</th>
                  <th>Data Scope</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                ${titlesHTML}
              </tbody>
            </table>
          </div>
        </div>
        
        <!-- Right: Job positions -->
        <div>
          <div class="section-header" style="margin-bottom:12px;">
            <h3 style="font-size:15px; font-weight:600;">Vị trí Công việc</h3>
            <button class="btn btn-secondary" id="btn-admin-add-pos" style="height:32px; font-size:12px;">Thêm vị trí</button>
          </div>
          <div style="display:flex; flex-direction:column; gap:12px; max-height:420px; overflow-y:auto; padding-right:4px;">
            ${positionsHTML}
          </div>
        </div>
      </div>
    `;

    // Bind events
    document.getElementById("btn-admin-add-title").addEventListener("click", () => {
      this.openTitleFormDrawer(null);
    });

    panel.querySelectorAll(".edit-title-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = e.target.getAttribute("data-id");
        this.openTitleFormDrawer(id);
      });
    });

    panel.querySelectorAll(".delete-title-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = e.target.getAttribute("data-id");
        if (confirm("Bạn có chắc chắn muốn xóa chức danh này?")) {
          db.deleteTitle(id);
          this.renderActivePanel();
        }
      });
    });

    document.getElementById("btn-admin-add-pos").addEventListener("click", () => {
      alert("Tính năng thêm mới Vị trí công việc đang được cập nhật!");
    });
  }

  openTitleFormDrawer(id) {
    const drawer = document.getElementById("detail-drawer");
    const overlay = document.getElementById("detail-drawer-overlay");
    const title = document.getElementById("drawer-title");
    const body = document.getElementById("drawer-body-content");
    
    const isEdit = id !== null;
    const titleData = isEdit ? db.data.titles.find(t => t.id === id) : null;
    
    title.textContent = isEdit ? `Sửa chức danh: ${titleData.name}` : "Thêm chức danh mới";

    body.innerHTML = `
      <form id="admin-title-form" style="display:flex; flex-direction:column; gap:16px;">
        <div class="form-group">
          <label>Tên chức danh</label>
          <input type="text" class="form-control" name="name" value="${isEdit ? titleData.name : ''}" required>
        </div>
        <div class="form-group">
          <label>Mã vai trò định danh (Code)</label>
          <input type="text" class="form-control" name="code" value="${isEdit ? titleData.code : ''}" ${isEdit ? 'disabled' : 'required'}>
        </div>
        <div class="form-group">
          <label>Cấp độ phân bậc (Hierarchy level - Số càng nhỏ cấp càng cao)</label>
          <input type="number" class="form-control" name="hierarchy" value="${isEdit ? titleData.hierarchy : 7}" required>
        </div>
        <div class="form-group">
          <label>Phạm vi dữ liệu mặc định (Data Scope)</label>
          <select class="form-control" name="dataScope">
            <option value="ALL" ${isEdit && titleData.dataScope === 'ALL' ? 'selected' : ''}>Toàn quyền (ALL)</option>
            <option value="DIVISION" ${isEdit && titleData.dataScope === 'DIVISION' ? 'selected' : ''}>Trong Khối (DIVISION)</option>
            <option value="DEPARTMENT" ${isEdit && titleData.dataScope === 'DEPARTMENT' ? 'selected' : ''}>Trong Phòng ban (DEPARTMENT)</option>
            <option value="TEAM" ${isEdit && titleData.dataScope === 'TEAM' ? 'selected' : ''}>Trong Nhóm (TEAM)</option>
            <option value="PERSONAL" ${isEdit && titleData.dataScope === 'PERSONAL' ? 'selected' : ''}>Chỉ cá nhân (PERSONAL)</option>
          </select>
        </div>
        
        <div style="display:flex; gap:12px; margin-top:20px;">
          <button type="submit" class="btn btn-primary" style="flex:1;">Lưu</button>
          <button type="button" class="btn btn-secondary" id="btn-cancel-title-form">Hủy</button>
        </div>
      </form>
    `;

    document.getElementById("btn-cancel-title-form").addEventListener("click", () => {
      drawer.classList.remove("open");
      overlay.style.display = "none";
    });

    document.getElementById("admin-title-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      
      const fields = {
        name: formData.get("name"),
        hierarchy: parseInt(formData.get("hierarchy")),
        dataScope: formData.get("dataScope")
      };

      if (isEdit) {
        db.updateTitle(id, fields);
      } else {
        const newTitle = {
          id: "t-" + Date.now(),
          code: formData.get("code").toUpperCase(),
          permissions: [],
          ...fields
        };
        db.addTitle(newTitle);
      }

      alert("Cập nhật chức danh thành công!");
      drawer.classList.remove("open");
      overlay.style.display = "none";
      this.renderActivePanel();
    });

    overlay.style.display = "block";
    drawer.classList.add("open");
  }

  // --- TAB 3: EMPLOYEES DIRECTORY ---
  renderEmployeesPanel(panel) {
    const tableRows = db.data.employees.map(emp => {
      const title = db.data.titles.find(t => t.id === emp.titleId);
      const titleName = title ? title.name : emp.roleCode;
      
      return `
        <tr>
          <td>
            <div style="display:flex; align-items:center; gap:10px;">
              <img src="${emp.avatar}" style="width:32px; height:32px; border-radius:50%; object-fit:cover;">
              <div style="font-weight:600; color:white;">${emp.name}</div>
            </div>
          </td>
          <td><code>${emp.id}</code></td>
          <td>${titleName}</td>
          <td>${emp.departmentId}</td>
          <td>
            <span style="font-size:11px; padding:3px 6px; border-radius:4px; font-weight:600; 
              color: ${emp.status === 'ACTIVE' ? 'var(--success)' : 'var(--error)'}; 
              background: ${emp.status === 'ACTIVE' ? 'var(--success-glow)' : 'var(--error-glow)'}">
              ${emp.status === 'ACTIVE' ? 'Hoạt động' : 'Khóa'}
            </span>
          </td>
          <td>
            <button class="btn btn-secondary edit-emp-btn" data-id="${emp.id}" style="height:26px; padding:0 8px; font-size:10px;">Hồ sơ</button>
            <button class="btn btn-secondary lock-emp-btn" data-id="${emp.id}" style="height:26px; padding:0 8px; font-size:10px;">
              ${emp.status === 'LOCKED' ? 'Mở' : 'Khóa'}
            </button>
            <button class="btn btn-danger delete-emp-btn" data-id="${emp.id}" style="height:26px; padding:0 8px; font-size:10px;">Xóa</button>
          </td>
        </tr>
      `;
    }).join("");

    panel.innerHTML = `
      <div class="glass" style="padding:20px;">
        <div class="section-header" style="margin-bottom:16px;">
          <h3 style="font-size:15px; font-weight:600;">Danh sách Nhân sự toàn Công ty</h3>
          <div style="display:flex; gap:8px;">
            <button class="btn btn-secondary" id="btn-admin-export-excel"><i data-lucide="download"></i> Xuất Excel</button>
            <button class="btn btn-secondary" id="btn-admin-import-excel"><i data-lucide="upload"></i> Nhập Excel</button>
            <button class="btn btn-primary" id="btn-admin-add-emp"><i data-lucide="user-plus"></i> Thêm nhân viên</button>
          </div>
        </div>
        <div class="admin-table-container" style="max-height: 400px; overflow-y:auto;">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Nhân viên</th>
                <th>Mã số</th>
                <th>Chức vụ</th>
                <th>Phòng ban</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              ${tableRows}
            </tbody>
          </table>
        </div>
      </div>
    `;

    // Bind event actions
    panel.querySelectorAll(".edit-emp-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = e.target.getAttribute("data-id");
        window.dispatchEvent(new CustomEvent("eos-navigate-view", { detail: { view: "workspace", employeeId: id } }));
      });
    });

    panel.querySelectorAll(".lock-emp-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = e.target.getAttribute("data-id");
        const emp = db.data.employees.find(x => x.id === id);
        if (emp) {
          const locked = emp.status === "LOCKED";
          db.lockEmployee(id, !locked);
          this.renderActivePanel();
        }
      });
    });

    panel.querySelectorAll(".delete-emp-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = e.target.getAttribute("data-id");
        if (confirm("Bạn có chắc chắn muốn xóa nhân viên này khỏi hệ thống?")) {
          db.deleteEmployee(id);
          this.renderActivePanel();
        }
      });
    });

    document.getElementById("btn-admin-add-emp").addEventListener("click", () => {
      this.openAddEmployeeDrawer();
    });

    document.getElementById("btn-admin-export-excel").addEventListener("click", () => {
      alert("Đang trích xuất Excel... Tải xuống thành công tệp 'Danh_Sach_Nhan_Su_Mai_Garden.xlsx'!");
    });

    document.getElementById("btn-admin-import-excel").addEventListener("click", () => {
      alert("Vui lòng chọn tệp .xlsx chứa thông tin nhân sự để nhập hàng loạt.");
    });
  }

  openAddEmployeeDrawer() {
    const drawer = document.getElementById("detail-drawer");
    const overlay = document.getElementById("detail-drawer-overlay");
    const title = document.getElementById("drawer-title");
    const body = document.getElementById("drawer-body-content");
    
    title.textContent = "Thêm nhân viên mới";

    const titleOptions = db.data.titles.map(t => `<option value="${t.id}">${t.name}</option>`).join("");
    
    // Compile parent options
    const deptOptions = [];
    const collectDepts = (node) => {
      deptOptions.push(`<option value="${node.id}">${node.name}</option>`);
      if (node.children) node.children.forEach(collectDepts);
    };
    collectDepts(db.data.orgTree);

    const managerOptions = db.data.employees.map(e => `<option value="${e.id}">${e.name}</option>`).join("");

    body.innerHTML = `
      <form id="admin-add-emp-form" style="display:flex; flex-direction:column; gap:16px;">
        <div class="form-group">
          <label>Mã nhân viên (vd: EOS-123)</label>
          <input type="text" class="form-control" name="id" required>
        </div>
        <div class="form-group">
          <label>Họ và Tên</label>
          <input type="text" class="form-control" name="name" required>
        </div>
        <div class="form-group">
          <label>Email liên hệ</label>
          <input type="email" class="form-control" name="email" required>
        </div>
        <div class="form-group">
          <label>Điện thoại</label>
          <input type="text" class="form-control" name="phone">
        </div>
        <div class="form-group">
          <label>Chức danh (Title)</label>
          <select class="form-control" name="titleId">
            ${titleOptions}
          </select>
        </div>
        <div class="form-group">
          <label>Bộ phận (Department)</label>
          <select class="form-control" name="departmentId">
            ${deptOptions.join("")}
          </select>
        </div>
        <div class="form-group">
          <label>Người quản lý trực tiếp</label>
          <select class="form-control" name="managerId">
            <option value="">-- Không có --</option>
            ${managerOptions}
          </select>
        </div>
        
        <div style="display:flex; gap:12px; margin-top:20px;">
          <button type="submit" class="btn btn-primary" style="flex:1;">Tạo nhân sự</button>
          <button type="button" class="btn btn-secondary" id="btn-cancel-add-emp">Hủy</button>
        </div>
      </form>
    `;

    document.getElementById("btn-cancel-add-emp").addEventListener("click", () => {
      drawer.classList.remove("open");
      overlay.style.display = "none";
    });

    document.getElementById("admin-add-emp-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const titleId = formData.get("titleId");
      const title = db.data.titles.find(t => t.id === titleId);
      
      const newEmp = {
        id: formData.get("id"),
        name: formData.get("name"),
        email: formData.get("email"),
        phone: formData.get("phone"),
        titleId: titleId,
        roleCode: title ? title.code : "STAFF",
        departmentId: formData.get("departmentId"),
        managerId: formData.get("managerId") || null,
        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120",
        status: "ACTIVE",
        joinDate: new Date().toISOString().split("T")[0],
        skills: [],
        certificates: [],
        training: [],
        leaves: { total: 12, used: 0, pending: 0 },
        timecard: { present: 0, absent: 0, late: 0 }
      };

      const success = db.addEmployee(newEmp);
      if (success) {
        alert("Thêm nhân viên mới thành công!");
        drawer.classList.remove("open");
        overlay.style.display = "none";
        this.renderActivePanel();
      } else {
        alert("Mã nhân viên đã tồn tại!");
      }
    });

    overlay.style.display = "block";
    drawer.classList.add("open");
  }

  // --- TAB 4: AUDIT LOG PANEL ---
  renderAuditPanel(panel) {
    const logsHTML = db.data.auditLogs.map(log => `
      <tr>
        <td><code>${new Date(log.createdAt).toLocaleTimeString()}</code></td>
        <td><strong>${log.userName}</strong></td>
        <td>
          <span style="font-size:11px; padding:2px 6px; border-radius:4px; font-weight:600; 
            color: ${log.action === 'CREATE' ? 'var(--success)' : log.action === 'UPDATE' ? 'var(--accent-secondary)' : 'var(--error)'}; 
            background: ${log.action === 'CREATE' ? 'var(--success-glow)' : log.action === 'UPDATE' ? 'var(--accent-secondary-glow)' : 'var(--error-glow)'}">
            ${log.action}
          </span>
        </td>
        <td>${log.entityName} (<code>${log.entityId}</code>)</td>
        <td>${log.reason}</td>
      </tr>
    `).join("");

    panel.innerHTML = `
      <div class="glass" style="padding:20px;">
        <h3 style="font-size:15px; font-weight:600; margin-bottom:16px;">Nhật ký Hoạt động hệ thống</h3>
        <div class="admin-table-container" style="max-height: 450px; overflow-y:auto;">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Thời gian</th>
                <th>Người thao tác</th>
                <th>Hành động</th>
                <th>Đối tượng tác động</th>
                <th>Lý do / Mô tả chi tiết</th>
              </tr>
            </thead>
            <tbody>
              ${logsHTML || `<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">Không có nhật ký nào.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // --- TAB 5: FORM BUILDER PANEL ---
  renderFormsPanel(panel) {
    panel.innerHTML = `
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:24px;">
        <!-- Left: Form Creator Configuration -->
        <div class="glass" style="padding:20px;">
          <h3 style="font-size:15px; font-weight:600; margin-bottom:16px;">Trình tạo Biểu mẫu động</h3>
          <form id="builder-meta-form" style="display:flex; flex-direction:column; gap:16px;">
            <div class="form-group">
              <label>Tên biểu mẫu (vd: Đơn xin thanh toán)</label>
              <input type="text" class="form-control" id="builder-name" required>
            </div>
            <div class="form-group">
              <label>Mã biểu mẫu (vd: FORM_PAY)</label>
              <input type="text" class="form-control" id="builder-code" required>
            </div>
            
            <div style="border-top:1px solid var(--border-color); margin-top:12px; padding-top:12px;">
              <h4 style="font-size:13px; font-weight:600; margin-bottom:8px;">Các trường nhập liệu (Fields):</h4>
              <div id="builder-fields-list" style="display:flex; flex-direction:column; gap:8px; margin-bottom:12px;">
                <!-- Fields render here -->
              </div>
              <div style="display:flex; gap:8px;">
                <button type="button" class="btn btn-secondary" id="btn-builder-add-text" style="height:32px; font-size:11px;"><i data-lucide="plus"></i> Text</button>
                <button type="button" class="btn btn-secondary" id="btn-builder-add-number" style="height:32px; font-size:11px;"><i data-lucide="plus"></i> Number</button>
                <button type="button" class="btn btn-secondary" id="btn-builder-add-date" style="height:32px; font-size:11px;"><i data-lucide="plus"></i> Date</button>
              </div>
            </div>

            <button type="submit" class="btn btn-primary" style="margin-top:20px;">Lưu & Xuất bản Biểu mẫu</button>
          </form>
        </div>

        <!-- Right: Interactive Live Preview -->
        <div class="glass" style="padding:20px;">
          <h3 style="font-size:15px; font-weight:600; margin-bottom:16px;">Xem trước biểu mẫu trực tiếp</h3>
          <div class="form-preview-area" id="builder-preview-area">
            <p style="color:var(--text-muted); font-size:12px; text-align:center;">Thêm các trường ở bên trái để xem trước biểu mẫu được sinh ra tại đây.</p>
          </div>
        </div>
      </div>
    `;

    // Reset temporary state
    this.builderFields = [];

    // Bind field additions
    document.getElementById("btn-builder-add-text").addEventListener("click", () => this.addBuilderField("text"));
    document.getElementById("btn-builder-add-number").addEventListener("click", () => this.addBuilderField("number"));
    document.getElementById("btn-builder-add-date").addEventListener("click", () => this.addBuilderField("date"));

    // Form builder submit
    document.getElementById("builder-meta-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("builder-name").value;
      const code = document.getElementById("builder-code").value.toUpperCase();
      
      if (this.builderFields.length === 0) {
        alert("Vui lòng thêm ít nhất một trường nhập liệu!");
        return;
      }

      const success = db.addForm({
        name: name,
        code: code,
        schema: this.builderFields
      });

      if (success) {
        alert(`Đã tạo và kích hoạt biểu mẫu '${name}' thành công!`);
        this.renderActivePanel();
      }
    });
  }

  addBuilderField(type) {
    const label = prompt(`Nhập nhãn (Label) cho trường ${type.toUpperCase()}:`);
    if (!label) return;

    const name = "field_" + Date.now();
    this.builderFields.push({
      type: type,
      name: name,
      label: label,
      required: true
    });

    this.updateBuilderFieldsList();
    this.updateBuilderLivePreview();
  }

  updateBuilderFieldsList() {
    const list = document.getElementById("builder-fields-list");
    if (!list) return;
    
    list.innerHTML = this.builderFields.map((f, idx) => `
      <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(255,255,255,0.02); border:1px solid var(--border-color); padding:8px 12px; border-radius:6px; font-size:12px;">
        <span><strong>${f.label}</strong> (${f.type})</span>
        <button type="button" class="btn btn-danger remove-field-btn" data-index="${idx}" style="height:22px; padding:0 6px; font-size:9px;">Xóa</button>
      </div>
    `).join("");

    list.querySelectorAll(".remove-field-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const idx = parseInt(e.target.getAttribute("data-index"));
        this.builderFields.splice(idx, 1);
        this.updateBuilderFieldsList();
        this.updateBuilderLivePreview();
      });
    });
  }

  updateBuilderLivePreview() {
    const preview = document.getElementById("builder-preview-area");
    if (!preview) return;

    if (this.builderFields.length === 0) {
      preview.innerHTML = `<p style="color:var(--text-muted); font-size:12px; text-align:center;">Thêm các trường ở bên trái để xem trước biểu mẫu được sinh ra tại đây.</p>`;
      return;
    }

    const fieldsHTML = this.builderFields.map(f => `
      <div class="form-group" style="margin-bottom:12px;">
        <label>${f.label} *</label>
        <input type="${f.type}" class="form-control" disabled placeholder="Trường nhập liệu: ${f.type}">
      </div>
    `).join("");

    preview.innerHTML = `
      <div style="font-weight:700; font-size:14px; margin-bottom:16px; border-bottom:1px solid var(--border-color); padding-bottom:8px; text-align:center;">BIỂU MẪU XEM TRƯỚC</div>
      <form style="display:flex; flex-direction:column; gap:12px;">
        ${fieldsHTML}
        <button type="button" class="btn btn-primary" style="margin-top:12px;" disabled>Gửi đơn nháp</button>
      </form>
    `;
  }

  // --- TAB 6: RECYCLE BIN PANEL ---
  renderRecyclePanel(panel) {
    const recycleRows = db.data.recycleBin.map(rec => `
      <tr>
        <td><code>${new Date(rec.deletedAt).toLocaleDateString()}</code></td>
        <td><strong>${rec.entityName}</strong></td>
        <td>${rec.recordData.name} (<code>${rec.entityId}</code>)</td>
        <td>
          <button class="btn btn-primary restore-rec-btn" data-id="${rec.id}" style="height:26px; padding:0 8px; font-size:10px;"><i data-lucide="rotate-ccw" style="width:12px; height:12px;"></i> Khôi phục</button>
        </td>
      </tr>
    `).join("");

    panel.innerHTML = `
      <div class="glass" style="padding:20px;">
        <h3 style="font-size:15px; font-weight:600; margin-bottom:16px;">Thùng rác Lưu trữ Tạm thời</h3>
        <div class="admin-table-container">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Ngày xóa</th>
                <th>Loại dữ liệu</th>
                <th>Tên / Nội dung bản ghi</th>
                <th>Thao tác khôi phục</th>
              </tr>
            </thead>
            <tbody>
              ${recycleRows || `<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">Thùng rác trống.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;

    panel.querySelectorAll(".restore-rec-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const recycleId = e.currentTarget.getAttribute("data-id");
        if (confirm("Khôi phục bản ghi này về vị trí cũ?")) {
          const success = db.restoreRecord(recycleId);
          if (success) {
            alert("Khôi phục bản ghi thành công!");
            this.renderActivePanel();
          }
        }
      });
    });
  }
}

export const systemAdmin = {
  instance: null,
  init() {
    this.instance = new SystemAdmin();
  }
};
