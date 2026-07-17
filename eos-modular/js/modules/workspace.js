/**
 * EOS - Enterprise Operating System
 * Employee Workspace Module
 */

import { db } from "../db.js";
import { iam } from "./iam.js";
import { renderNotesWidget } from "../components/notes.js";
import { renderCalendarWidget } from "../components/calendar.js";

class EmployeeWorkspace {
  constructor() {
    this.container = document.getElementById("workspace-content-container");
    this.activeTab = "calendar"; // Default sub-tab: calendar, kpi, journal, forms
    this.targetEmployeeId = null;
    
    this.init();
  }

  init() {
    if (!this.container) return;
    
    // Listen to custom navigation events
    window.addEventListener("eos-navigate-workspace", (e) => {
      this.targetEmployeeId = e.detail.employeeId;
      this.render();
    });

    window.addEventListener("eos-role-changed", () => {
      // Re-evaluate current workspace viewing rights
      this.render();
    });
  }

  setEmployeeId(id) {
    this.targetEmployeeId = id;
  }

  render() {
    this.container.innerHTML = "";
    
    // Use target employee, or fall back to current logged-in user
    const loggedInUser = iam.getCurrentUser();
    const empId = this.targetEmployeeId || loggedInUser.id;
    
    const emp = db.data.employees.find(e => e.id === empId);
    if (!emp) {
      this.container.innerHTML = `<div class="glass" style="padding:24px; text-align:center; color:var(--text-muted);">Không tìm thấy thông tin nhân viên hoặc tài khoản đã bị xóa.</div>`;
      return;
    }
    
    // Check Data Scope access
    const hasAccess = iam.hasDataScopeAccess(emp.departmentId, emp.id);
    if (!hasAccess) {
      this.container.innerHTML = `
        <div class="glass" style="padding:48px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:16px;">
          <i data-lucide="shield-alert" style="width:48px; height:48px; color:var(--error);"></i>
          <h3 style="font-size:18px; font-weight:700;">Từ chối truy cập (Access Denied)</h3>
          <p style="font-size:13px; color:var(--text-muted); max-width:400px;">Vai trò hiện tại của bạn không được phân quyền để xem dữ liệu nhân viên này do giới hạn Phạm vi dữ liệu (Data Scope).</p>
        </div>
      `;
      if (typeof lucide !== "undefined") lucide.createIcons();
      return;
    }

    const title = db.data.titles.find(t => t.id === emp.titleId);
    const titleName = title ? title.name : emp.roleCode;
    const manager = db.data.employees.find(e => e.id === emp.managerId);
    
    // Left profile card
    const profileCardHTML = `
      <div class="profile-card glass">
        <div class="profile-avatar-wrapper">
          <img src="${emp.avatar}" alt="Avatar" class="profile-avatar" id="ws-avatar-img">
        </div>
        <h3 class="profile-name">${emp.name}</h3>
        <p class="profile-title">${titleName}</p>
        
        <div style="margin: 12px 0; display:flex; gap:8px; width:100%;">
          ${iam.hasPermission("employee:write") || loggedInUser.id === emp.id ? `
            <button class="btn btn-primary" id="btn-edit-profile" style="flex:1; height:32px; font-size:12px;">Sửa hồ sơ</button>
          ` : ""}
          ${iam.hasPermission("employee:write") && loggedInUser.id !== emp.id ? `
            <button class="btn btn-danger" id="btn-lock-account" style="height:32px; font-size:12px;">
              ${emp.status === 'LOCKED' ? 'Mở khóa' : 'Khóa tài khoản'}
            </button>
          ` : ""}
        </div>

        <div class="profile-details-list">
          <div class="profile-detail-item">
            <span class="profile-detail-label">Mã nhân sự:</span>
            <span class="profile-detail-value">${emp.id}</span>
          </div>
          <div class="profile-detail-item">
            <span class="profile-detail-label">Trạng thái:</span>
            <span class="profile-detail-value" style="color: ${emp.status === 'ACTIVE' ? 'var(--success)' : 'var(--error)'}">
              ${emp.status === 'ACTIVE' ? 'Hoạt động' : 'Bị khóa'}
            </span>
          </div>
          <div class="profile-detail-item">
            <span class="profile-detail-label">Email:</span>
            <span class="profile-detail-value">${emp.email}</span>
          </div>
          <div class="profile-detail-item">
            <span class="profile-detail-label">Điện thoại:</span>
            <span class="profile-detail-value">${emp.phone || "N/A"}</span>
          </div>
          <div class="profile-detail-item">
            <span class="profile-detail-label">Phòng ban:</span>
            <span class="profile-detail-value">${emp.departmentId}</span>
          </div>
          <div class="profile-detail-item">
            <span class="profile-detail-label">Quản lý trực tiếp:</span>
            <span class="profile-detail-value">${manager ? manager.name : "Không có"}</span>
          </div>
          <div class="profile-detail-item">
            <span class="profile-detail-label">Ngày gia nhập:</span>
            <span class="profile-detail-value">${emp.joinDate}</span>
          </div>
        </div>

        <div style="width:100%; border-top:1px solid var(--border-color); margin-top:16px; padding-top:16px; text-align:left;">
          <h4 style="font-size:12px; font-weight:700; color:var(--text-muted); text-transform:uppercase; margin-bottom:8px;">Hồ sơ Năng lực (Skills)</h4>
          <div style="display:flex; flex-wrap:wrap; gap:6px;">
            ${(emp.skills || []).map(sk => `<span style="font-size:10px; background:rgba(255,255,255,0.05); border:1px solid var(--border-color); padding:4px 8px; border-radius:4px;">${sk}</span>`).join("")}
          </div>
        </div>

        <div style="width:100%; border-top:1px solid var(--border-color); margin-top:16px; padding-top:16px; text-align:left;">
          <h4 style="font-size:12px; font-weight:700; color:var(--text-muted); text-transform:uppercase; margin-bottom:8px;">Bằng cấp & Chứng chỉ</h4>
          <div style="display:flex; flex-direction:column; gap:6px; font-size:11px; color:var(--text)">
            ${(emp.certificates || []).map(cert => `<div>• ${cert}</div>`).join("") || `<span style="color:var(--text-muted)">Chưa cập nhật</span>`}
          </div>
        </div>

        <div style="width:100%; border-top:1px solid var(--border-color); margin-top:16px; padding-top:16px; text-align:left;">
          <h4 style="font-size:12px; font-weight:700; color:var(--text-muted); text-transform:uppercase; margin-bottom:8px;">Đào tạo nội bộ</h4>
          <div style="display:flex; flex-direction:column; gap:6px; font-size:11px; color:var(--text)">
            ${(emp.training || []).map(train => `<div>• ${train}</div>`).join("") || `<span style="color:var(--text-muted)">Chưa cập nhật</span>`}
          </div>
        </div>
      </div>
    `;

    // Right workspace panel structure
    const workspacePanelHTML = `
      <div class="workspace-panels">
        <!-- Sub-tabs -->
        <div class="panel-card glass" style="padding:16px;">
          <div class="w-tabs">
            <button class="w-tab ${this.activeTab === 'calendar' ? 'active' : ''}" data-tab="calendar">Lịch làm việc & Chấm công</button>
            <button class="w-tab ${this.activeTab === 'kpi' ? 'active' : ''}" data-tab="kpi">KPI & OKR</button>
            <button class="w-tab ${this.activeTab === 'journal' ? 'active' : ''}" data-tab="journal">Nhật ký & Ghi chú</button>
            <button class="w-tab ${this.activeTab === 'forms' ? 'active' : ''}" data-tab="forms">Đăng ký & Duyệt đơn</button>
          </div>

          <!-- Sub-tab contents -->
          <div id="w-tab-content" style="margin-top:16px;">
            <!-- Rendered below -->
          </div>
        </div>
      </div>
    `;

    // Assemble grid layout
    const grid = document.createElement("div");
    grid.className = "workspace-grid";
    grid.innerHTML = profileCardHTML + workspacePanelHTML;
    this.container.appendChild(grid);
    
    // Render the active sub-tab contents
    this.renderSubTab(emp);

    // Bind event handlers
    this.bindEvents(emp);

    if (typeof lucide !== "undefined") {
      lucide.createIcons();
    }
  }

  renderSubTab(emp) {
    const tabContainer = document.getElementById("w-tab-content");
    if (!tabContainer) return;
    tabContainer.innerHTML = "";

    if (this.activeTab === "calendar") {
      // 1. Attendance overview card
      const attendCard = document.createElement("div");
      attendCard.style.cssText = "display:grid; grid-template-columns: repeat(3, 1fr); gap:16px; margin-bottom:20px;";
      attendCard.innerHTML = `
        <div class="glass" style="padding:12px; text-align:center;">
          <div style="font-size:11px; color:var(--text-muted);">Có mặt</div>
          <div style="font-size:20px; font-weight:700; color:var(--success); margin-top:4px;">${emp.timecard?.present || 0} ngày</div>
        </div>
        <div class="glass" style="padding:12px; text-align:center;">
          <div style="font-size:11px; color:var(--text-muted);">Đi muộn / Về sớm</div>
          <div style="font-size:20px; font-weight:700; color:var(--warning); margin-top:4px;">${emp.timecard?.late || 0} ngày</div>
        </div>
        <div class="glass" style="padding:12px; text-align:center;">
          <div style="font-size:11px; color:var(--text-muted);">Nghỉ phép năm</div>
          <div style="font-size:20px; font-weight:700; color:var(--accent-secondary); margin-top:4px;">${emp.leaves?.used || 0} / ${emp.leaves?.total || 12} ngày</div>
        </div>
      `;
      tabContainer.appendChild(attendCard);

      // 2. Calendar widget
      const calendarDiv = document.createElement("div");
      calendarDiv.id = "ws-calendar-container";
      tabContainer.appendChild(calendarDiv);
      renderCalendarWidget(calendarDiv, emp.id);

    } else if (this.activeTab === "kpi") {
      // Show simulated KPIs list
      const kpis = [
        { name: "Hiệu suất công việc cá nhân", weight: 0.4, current: 85, target: 100 },
        { name: "Thời gian phản hồi nghiệp vụ", weight: 0.3, current: 90, target: 95 },
        { name: "Đóng góp văn hóa/đào tạo nội bộ", weight: 0.3, current: 75, target: 80 }
      ];

      tabContainer.innerHTML = `
        <h4 style="font-size:14px; font-weight:600; margin-bottom:12px;">Đánh giá KPI & OKR cá nhân</h4>
        <div style="display:flex; flex-direction:column; gap:16px;">
          ${kpis.map((kpi, idx) => `
            <div class="kpi-item glass" style="padding:16px; border-radius:8px;">
              <div class="kpi-item-header">
                <span>${kpi.name}</span>
                <span style="color:var(--accent-secondary);">${kpi.current}% / Target: ${kpi.target}%</span>
              </div>
              <div class="progress-bar-container" style="margin-top:8px; height:6px;">
                <div class="progress-bar emerald" style="width: ${(kpi.current / kpi.target) * 100}%"></div>
              </div>
              <div class="kpi-item-meta" style="margin-top:8px;">
                <span>Trọng số: ${(kpi.weight * 100)}%</span>
                ${iam.hasPermission("kpi:write") ? `
                  <button class="btn btn-secondary edit-kpi-btn" data-index="${idx}" style="height:24px; padding:0 8px; font-size:10px;">Cập nhật trị số</button>
                ` : ""}
              </div>
            </div>
          `).join("")}
        </div>
      `;

      // KPI Update handler
      tabContainer.querySelectorAll(".edit-kpi-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
          const index = e.target.getAttribute("data-index");
          const newVal = prompt("Nhập giá trị phần trăm hoàn thành mới (0 - 100):");
          if (newVal !== null && !isNaN(newVal)) {
            alert(`Cập nhật chỉ số KPI index ${index} thành ${newVal}% thành công!`);
            this.render();
          }
        });
      });

    } else if (this.activeTab === "journal") {
      // Notes widget for journaling
      const notesDiv = document.createElement("div");
      notesDiv.id = "ws-notes-container";
      tabContainer.appendChild(notesDiv);
      renderNotesWidget(notesDiv, "EMPLOYEE", emp.id);

    } else if (this.activeTab === "forms") {
      // Display active Form templates to register
      const activeForms = db.data.forms.filter(f => f.active);
      tabContainer.innerHTML = `
        <h4 style="font-size:14px; font-weight:600; margin-bottom:12px;">Đăng ký đơn xin nghỉ phép, đề nghị thanh toán</h4>
        <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap:12px; margin-bottom:24px;">
          ${activeForms.map(form => `
            <div class="glass" style="padding:16px; border-radius:8px; text-align:center; display:flex; flex-direction:column; justify-content:space-between; height:120px;">
              <div style="font-size:13px; font-weight:600;">${form.name}</div>
              <button class="btn btn-primary submit-form-btn" data-id="${form.id}" style="height:32px; font-size:12px; margin-top:8px;">Tạo đơn mới</button>
            </div>
          `).join("")}
        </div>

        <h4 style="font-size:14px; font-weight:600; margin-bottom:12px; border-top:1px solid var(--border-color); padding-top:16px;">Lịch sử gửi đơn phê duyệt</h4>
        <table class="admin-table">
          <thead>
            <tr>
              <th>Loại đơn</th>
              <th>Ngày nộp</th>
              <th>Lý do / Nội dung</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Đơn xin nghỉ phép</td>
              <td>2026-07-15</td>
              <td>Xin nghỉ phép năm đi du lịch gia đình</td>
              <td><span style="color:var(--success)">Đã duyệt</span></td>
            </tr>
            <tr>
              <td>Đề nghị thanh toán</td>
              <td>2026-07-16</td>
              <td>Thanh toán hóa đơn hosting quý 2</td>
              <td><span style="color:var(--warning)">Đang duyệt</span></td>
            </tr>
          </tbody>
        </table>
      `;

      // Register dynamic form creation
      tabContainer.querySelectorAll(".submit-form-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
          const formId = e.target.getAttribute("data-id");
          const form = db.data.forms.find(f => f.id === formId);
          if (form) {
            this.openFormSubmitDrawer(form, emp);
          }
        });
      });
    }
  }

  bindEvents(emp) {
    // Sub-tab toggles
    this.container.querySelectorAll(".w-tab").forEach(btn => {
      btn.addEventListener("click", (e) => {
        this.container.querySelectorAll(".w-tab").forEach(b => b.classList.remove("active"));
        e.target.classList.add("active");
        this.activeTab = e.target.getAttribute("data-tab");
        this.renderSubTab(emp);
      });
    });

    // Profile editing
    const editBtn = document.getElementById("btn-edit-profile");
    if (editBtn) {
      editBtn.addEventListener("click", () => {
        this.openProfileEditDrawer(emp);
      });
    }

    // Account locking
    const lockBtn = document.getElementById("btn-lock-account");
    if (lockBtn) {
      lockBtn.addEventListener("click", () => {
        const isLocked = emp.status === "LOCKED";
        const ok = confirm(`Bạn có chắc chắn muốn ${isLocked ? 'mở khóa' : 'khóa'} tài khoản của ${emp.name}?`);
        if (ok) {
          db.lockEmployee(emp.id, !isLocked);
          this.render();
        }
      });
    }
  }

  openProfileEditDrawer(emp) {
    const drawer = document.getElementById("detail-drawer");
    const overlay = document.getElementById("detail-drawer-overlay");
    const title = document.getElementById("drawer-title");
    const body = document.getElementById("drawer-body-content");
    
    title.textContent = `Chỉnh sửa hồ sơ: ${emp.name}`;
    
    body.innerHTML = `
      <form id="edit-profile-form" style="display:flex; flex-direction:column; gap:16px;">
        <div class="form-group">
          <label>Họ và Tên</label>
          <input type="text" class="form-control" name="name" value="${emp.name}" required>
        </div>
        <div class="form-group">
          <label>Email</label>
          <input type="email" class="form-control" name="email" value="${emp.email}" required>
        </div>
        <div class="form-group">
          <label>Điện thoại</label>
          <input type="text" class="form-control" name="phone" value="${emp.phone || ''}">
        </div>
        <div class="form-group">
          <label>Avatar URL</label>
          <input type="text" class="form-control" name="avatar" value="${emp.avatar}">
        </div>
        <div class="form-group">
          <label>Kỹ năng (Phân tách bằng dấu phẩy)</label>
          <input type="text" class="form-control" name="skills" value="${(emp.skills || []).join(', ')}">
        </div>
        
        <div style="display:flex; gap:12px; margin-top:20px;">
          <button type="submit" class="btn btn-primary" style="flex:1;">Lưu thay đổi</button>
          <button type="button" class="btn btn-secondary" id="btn-cancel-edit">Hủy</button>
        </div>
      </form>
    `;

    // Event handlers
    document.getElementById("btn-cancel-edit").addEventListener("click", () => {
      drawer.classList.remove("open");
      overlay.style.display = "none";
    });

    document.getElementById("edit-profile-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const skillsStr = formData.get("skills");
      
      const updatedFields = {
        name: formData.get("name"),
        email: formData.get("email"),
        phone: formData.get("phone"),
        avatar: formData.get("avatar"),
        skills: skillsStr ? skillsStr.split(",").map(s => s.trim()).filter(Boolean) : []
      };

      const success = db.updateEmployee(emp.id, updatedFields);
      if (success) {
        alert("Cập nhật thông tin hồ sơ thành công!");
        drawer.classList.remove("open");
        overlay.style.display = "none";
        
        // If current user updated their own profile, sync global app layout too
        if (iam.getCurrentUser().id === emp.id) {
          iam.switchRole(iam.getCurrentRoleKey());
        } else {
          this.render();
        }
      }
    });

    overlay.style.display = "block";
    drawer.classList.add("open");
  }

  openFormSubmitDrawer(form, emp) {
    const drawer = document.getElementById("detail-drawer");
    const overlay = document.getElementById("detail-drawer-overlay");
    const title = document.getElementById("drawer-title");
    const body = document.getElementById("drawer-body-content");
    
    title.textContent = `Nộp mẫu đơn: ${form.name}`;
    
    // Generate dynamic form elements from JSON schema
    const formFieldsHTML = form.schema.map(field => {
      if (field.type === "select") {
        return `
          <div class="form-group">
            <label>${field.label} ${field.required ? '*' : ''}</label>
            <select class="form-control" name="${field.name}" ${field.required ? 'required' : ''}>
              ${field.options.map(opt => `<option value="${opt}">${opt}</option>`).join("")}
            </select>
          </div>
        `;
      } else {
        return `
          <div class="form-group">
            <label>${field.label} ${field.required ? '*' : ''}</label>
            <input type="${field.type}" class="form-control" name="${field.name}" ${field.required ? 'required' : ''}>
          </div>
        `;
      }
    }).join("");

    body.innerHTML = `
      <form id="submit-dynamic-form" style="display:flex; flex-direction:column; gap:16px;">
        ${formFieldsHTML}
        
        <div style="display:flex; gap:12px; margin-top:20px;">
          <button type="submit" class="btn btn-primary" style="flex:1;">Gửi phê duyệt</button>
          <button type="button" class="btn btn-secondary" id="btn-cancel-form">Hủy</button>
        </div>
      </form>
    `;

    document.getElementById("btn-cancel-form").addEventListener("click", () => {
      drawer.classList.remove("open");
      overlay.style.display = "none";
    });

    document.getElementById("submit-dynamic-form").addEventListener("submit", (e) => {
      e.preventDefault();
      
      // Simulate submission successfully
      alert(`Gửi '${form.name}' thành công! Trình tự duyệt: Leader -> Manager -> HR -> CEO.`);
      
      // Notify supervisor
      if (emp.managerId) {
        db.addNotification(emp.managerId, `Yêu cầu phê duyệt từ ${emp.name}`, `${emp.name} đã gửi đơn ${form.name} cần phê duyệt.`, "APPROVAL");
      }

      drawer.classList.remove("open");
      overlay.style.display = "none";
      this.render();
    });

    overlay.style.display = "block";
    drawer.classList.add("open");
  }
}

export const employeeWorkspace = {
  instance: null,
  init() {
    this.instance = new EmployeeWorkspace();
  }
};
