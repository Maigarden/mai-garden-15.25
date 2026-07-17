/**
 * EOS - Enterprise Operating System
 * Main SPA Coordinator (app.js)
 */

import { db } from "./db.js";
import { iam } from "./modules/iam.js";
import { companyMap } from "./modules/map.js";
import { employeeWorkspace } from "./modules/workspace.js";
import { systemAdmin } from "./modules/admin.js";

document.addEventListener("DOMContentLoaded", () => {
  // === APPLICATION STATE ===
  const state = {
    activeView: "map", // map, workspace, admin
  };

  // === REGISTER DOM ELEMENTS ===
  const DOM = {
    menuItems: document.querySelectorAll(".menu-item"),
    sections: document.querySelectorAll(".view-section"),
    
    // User Badges Sidebar
    currentUserAvatar: document.getElementById("current-user-avatar"),
    currentUserName: document.getElementById("current-user-name"),
    currentUserRoleDisplay: document.getElementById("current-user-role-display"),
    roleSelect: document.getElementById("role-select"),
    
    // Search
    globalSearch: document.getElementById("global-search"),
    searchDropdown: document.getElementById("search-dropdown"),
    
    // Notifications
    notifBtn: document.getElementById("notif-btn"),
    notifDropdown: document.getElementById("notification-dropdown"),
    notifListContainer: document.getElementById("notif-list-container"),
    clearNotifBtn: document.getElementById("clear-notif-btn"),
    
    // Drawers
    detailDrawer: document.getElementById("detail-drawer"),
    drawerOverlay: document.getElementById("detail-drawer-overlay"),
    closeDrawer: document.getElementById("close-drawer")
  };

  // === INITIALIZE MAIN SERVICES ===
  db.init();
  iam.init();
  companyMap.init();
  employeeWorkspace.init();
  systemAdmin.init();

  // === EVENT REGISTER ===
  
  // 1. Sidebar Nav click handlers
  DOM.menuItems.forEach(item => {
    item.addEventListener("click", (e) => {
      const view = e.currentTarget.getAttribute("data-view");
      navigateView(view);
    });
  });

  // 2. Role simulation switcher change handler
  DOM.roleSelect.addEventListener("change", (e) => {
    const roleKey = e.target.value;
    iam.switchRole(roleKey);
  });

  // Listen to Role changes to update layout
  window.addEventListener("eos-role-changed", (e) => {
    const user = e.detail;
    
    // Sync Select control value
    DOM.roleSelect.value = iam.getCurrentRoleKey();

    // Sync Sidebar badge
    DOM.currentUserAvatar.src = user.avatar;
    DOM.currentUserName.textContent = user.name;
    DOM.currentUserRoleDisplay.textContent = user.roleCode === "GUEST" ? "Guest" : user.roleCode;

    // Check Access & Lock Admin panel navigation item for guests/staff
    const menuAdmin = document.getElementById("menu-admin");
    const isAuthorizedAdmin = user.roleCode === "OWNER" || user.roleCode === "CEO" || user.roleCode === "COO" || iam.hasPermission("org:write") || iam.hasPermission("employee:write");
    
    if (menuAdmin) {
      if (!isAuthorizedAdmin) {
        menuAdmin.style.opacity = "0.4";
        menuAdmin.style.cursor = "not-allowed";
        if (state.activeView === "admin") {
          navigateView("map");
        }
      } else {
        menuAdmin.style.opacity = "1";
        menuAdmin.style.cursor = "pointer";
      }
    }

    // Refresh notifications count indicators
    updateNotificationsCount();
    
    // Trigger current active view repaint
    refreshActiveView();
  });

  // 3. Navigation custom events
  window.addEventListener("eos-navigate-view", (e) => {
    const targetView = e.detail.view;
    
    if (targetView === "workspace" && e.detail.employeeId) {
      employeeWorkspace.instance.setEmployeeId(e.detail.employeeId);
    }
    
    navigateView(targetView);
  });

  // 4. Global Search query handler
  DOM.globalSearch.addEventListener("keyup", (e) => {
    const query = e.target.value.toLowerCase().trim();
    if (!query) {
      DOM.searchDropdown.style.display = "none";
      return;
    }

    // Search Employees & Org departments
    const empResults = db.data.employees.filter(emp => emp.name.toLowerCase().includes(query) || emp.id.toLowerCase().includes(query));
    const deptResults = [];
    
    const searchDepts = (node) => {
      if (node.name.toLowerCase().includes(query) || node.id.toLowerCase().includes(query)) {
        deptResults.push(node);
      }
      if (node.children) node.children.forEach(searchDepts);
    };
    searchDepts(db.data.orgTree);

    // Render results
    let html = "";
    
    if (empResults.length > 0) {
      html += `<div style="font-size:10px; font-weight:700; color:var(--text-muted); padding:8px 16px; border-bottom:1px solid var(--border-color); text-transform:uppercase;">Nhân viên</div>`;
      empResults.forEach(emp => {
        html += `
          <div class="search-item" data-type="employee" data-id="${emp.id}">
            <img src="${emp.avatar}" style="width:24px; height:24px; border-radius:50%; object-fit:cover;">
            <div class="search-item-info">
              <span class="search-item-title">${emp.name}</span>
              <span class="search-item-subtitle">${emp.id}</span>
            </div>
          </div>
        `;
      });
    }

    if (deptResults.length > 0) {
      html += `<div style="font-size:10px; font-weight:700; color:var(--text-muted); padding:8px 16px; border-bottom:1px solid var(--border-color); text-transform:uppercase; margin-top:8px;">Bộ phận</div>`;
      deptResults.forEach(dept => {
        html += `
          <div class="search-item" data-type="department" data-id="${dept.id}">
            <div class="search-item-info">
              <span class="search-item-title">${dept.name}</span>
              <span class="search-item-subtitle">${dept.type} (${dept.id})</span>
            </div>
          </div>
        `;
      });
    }

    if (!html) {
      html = `<div style="padding:16px; font-size:12px; color:var(--text-muted); text-align:center;">Không tìm thấy kết quả phù hợp.</div>`;
    }

    DOM.searchDropdown.innerHTML = html;
    DOM.searchDropdown.style.display = "block";

    // Bind click actions to search items
    DOM.searchDropdown.querySelectorAll(".search-item").forEach(item => {
      item.addEventListener("click", (e) => {
        const type = e.currentTarget.getAttribute("data-type");
        const id = e.currentTarget.getAttribute("data-id");
        
        DOM.globalSearch.value = "";
        DOM.searchDropdown.style.display = "none";
        
        if (type === "employee") {
          employeeWorkspace.instance.setEmployeeId(id);
          navigateView("workspace");
        } else if (type === "department") {
          // Drill down in map to that department
          const node = db.findNodeById(db.data.orgTree, id);
          if (node) {
            companyMap.instance.drillDown(node);
            navigateView("map");
          }
        }
      });
    });
  });

  // Close search dropdown on clicking outside
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".search-wrapper")) {
      DOM.searchDropdown.style.display = "none";
    }
    if (!e.target.closest(".notification-dropdown") && !e.target.closest("#notif-btn")) {
      DOM.notifDropdown.style.display = "none";
    }
  });

  // 5. Notifications Drawer Toggle
  DOM.notifBtn.addEventListener("click", () => {
    const isVisible = DOM.notifDropdown.style.display === "block";
    DOM.notifDropdown.style.display = isVisible ? "none" : "block";
    
    if (!isVisible) {
      renderNotifications();
    }
  });

  DOM.clearNotifBtn.addEventListener("click", () => {
    const user = iam.getCurrentUser();
    db.data.notifications.forEach(n => {
      if (n.userId === user.id) n.read = true;
    });
    db.save();
    renderNotifications();
    updateNotificationsCount();
  });

  // Listen to new notifications at runtime
  window.addEventListener("eos-notification-received", () => {
    updateNotificationsCount();
    if (DOM.notifDropdown.style.display === "block") {
      renderNotifications();
    }
  });

  // 6. Slide-in Details Drawer Closing handlers
  DOM.closeDrawer.addEventListener("click", () => {
    DOM.detailDrawer.classList.remove("open");
    DOM.drawerOverlay.style.display = "none";
  });

  DOM.drawerOverlay.addEventListener("click", () => {
    DOM.detailDrawer.classList.remove("open");
    DOM.drawerOverlay.style.display = "none";
  });

  // === HELPER FUNCTIONS ===
  
  function navigateView(viewName) {
    // Check validation of admin link click
    if (viewName === "admin") {
      const user = iam.getCurrentUser();
      const isAuthorizedAdmin = user.roleCode === "OWNER" || user.roleCode === "CEO" || user.roleCode === "COO" || iam.hasPermission("org:write") || iam.hasPermission("employee:write");
      if (!isAuthorizedAdmin) {
        alert("Bạn không có quyền truy cập module Quản trị!");
        return;
      }
    }

    state.activeView = viewName;
    
    // Toggle active sidebar link
    DOM.menuItems.forEach(item => {
      if (item.getAttribute("data-view") === viewName) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });

    // Toggle active view panel section
    DOM.sections.forEach(sec => {
      if (sec.id === `${viewName}-section`) {
        sec.classList.add("active");
      } else {
        sec.classList.remove("active");
      }
    });

    refreshActiveView();
  }

  function refreshActiveView() {
    if (state.activeView === "map") {
      companyMap.instance.render();
    } else if (state.activeView === "workspace") {
      employeeWorkspace.instance.render();
    } else if (state.activeView === "admin") {
      systemAdmin.instance.render();
    }
  }

  function updateNotificationsCount() {
    const user = iam.getCurrentUser();
    const unreadCount = db.data.notifications.filter(n => n.userId === user.id && !n.read).length;
    const dot = DOM.notifBtn.querySelector(".badge-dot");
    
    if (unreadCount > 0) {
      dot.style.display = "block";
    } else {
      dot.style.display = "none";
    }
  }

  function renderNotifications() {
    const user = iam.getCurrentUser();
    const notifs = db.data.notifications.filter(n => n.userId === user.id);
    
    DOM.notifListContainer.innerHTML = notifs.map(n => `
      <div class="notif-item ${n.read ? '' : 'unread'}" data-id="${n.id}">
        <div class="notif-icon ${n.type.toLowerCase()}">
          <i data-lucide="${n.type === 'TASK' ? 'kanban-square' : n.type === 'COMMENT' ? 'messages-square' : 'file-check-2'}"></i>
        </div>
        <div class="notif-details">
          <div class="notif-content">${n.content}</div>
          <span class="notif-time">${new Date(n.createdAt).toLocaleTimeString()}</span>
        </div>
      </div>
    `).join("");

    if (notifs.length === 0) {
      DOM.notifListContainer.innerHTML = `<div style="padding:24px; text-align:center; color:var(--text-muted); font-size:12px;">Không có thông báo mới.</div>`;
    }

    // Bind click to read notification
    DOM.notifListContainer.querySelectorAll(".notif-item").forEach(item => {
      item.addEventListener("click", (e) => {
        const notifId = e.currentTarget.getAttribute("data-id");
        const notif = db.data.notifications.find(n => n.id === notifId);
        if (notif) {
          notif.read = true;
          db.save();
          updateNotificationsCount();
          renderNotifications();
        }
      });
    });

    if (typeof lucide !== "undefined") {
      lucide.createIcons();
    }
  }

  // Initial trigger to boot theme and elements
  iam.switchRole(iam.getCurrentRoleKey());
});
