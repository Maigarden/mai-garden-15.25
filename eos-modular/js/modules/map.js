/**
 * EOS - Enterprise Operating System
 * Company Map Module (Interactive SVG Tree)
 */

import { db } from "../db.js";
import { iam } from "./iam.js";
import { renderNotesWidget } from "../components/notes.js";

class CompanyMap {
  constructor() {
    this.viewport = document.getElementById("map-viewport");
    this.canvas = document.getElementById("map-canvas");
    this.svg = document.getElementById("connectors-svg");
    this.nodesContainer = document.getElementById("map-nodes-container");
    this.breadcrumbsContainer = document.getElementById("map-breadcrumbs-container");
    
    this.zoom = 1.0;
    this.panOffset = { x: 50, y: 50 };
    this.isDragging = false;
    this.dragStart = { x: 0, y: 0 };
    
    this.activeNodeId = "MG"; // Current root node in drill-down
    this.breadcrumbs = [{ id: "MG", name: "Tập đoàn Mai Garden" }];
    
    this.init();
  }

  init() {
    if (!this.viewport) return;
    
    this.setupZoomPan();
    this.setupToolbar();
    this.render();

    // Listen to role changes to re-evaluate and re-render permissions
    window.addEventListener("eos-role-changed", () => {
      // Re-validate drilldown root
      if (!iam.hasDataScopeAccess(this.activeNodeId)) {
        this.activeNodeId = iam.getCurrentUser().departmentId || "MG";
        this.breadcrumbs = [{ id: this.activeNodeId, name: this.getNodeName(this.activeNodeId) }];
      }
      this.render();
    });
  }

  getNodeName(id) {
    const node = db.findNodeById(db.data.orgTree, id);
    return node ? node.name : "Tập đoàn Mai Garden";
  }

  setupZoomPan() {
    // Pan dragging
    this.viewport.addEventListener("mousedown", (e) => {
      if (e.target.closest(".org-card")) return; // Don't drag when clicking card
      this.isDragging = true;
      this.viewport.style.cursor = "grabbing";
      this.dragStart = { x: e.clientX - this.panOffset.x, y: e.clientY - this.panOffset.y };
    });

    window.addEventListener("mousemove", (e) => {
      if (!this.isDragging) return;
      this.panOffset.x = e.clientX - this.dragStart.x;
      this.panOffset.y = e.clientY - this.dragStart.y;
      this.applyTransform();
    });

    window.addEventListener("mouseup", () => {
      this.isDragging = false;
      if (this.viewport) this.viewport.style.cursor = "grab";
    });

    // Zoom mousewheel
    this.viewport.addEventListener("wheel", (e) => {
      e.preventDefault();
      const zoomFactor = 1.1;
      if (e.deltaY < 0) {
        this.zoom = Math.min(2.0, this.zoom * zoomFactor);
      } else {
        this.zoom = Math.max(0.5, this.zoom / zoomFactor);
      }
      this.applyTransform();
    });
  }

  setupToolbar() {
    document.getElementById("zoom-in").addEventListener("click", () => {
      this.zoom = Math.min(2.0, this.zoom * 1.2);
      this.applyTransform();
    });
    
    document.getElementById("zoom-out").addEventListener("click", () => {
      this.zoom = Math.max(0.5, this.zoom / 1.2);
      this.applyTransform();
    });
    
    document.getElementById("zoom-fit").addEventListener("click", () => {
      this.zoom = 1.0;
      this.panOffset = { x: 50, y: 50 };
      this.applyTransform();
    });
  }

  applyTransform() {
    this.canvas.style.transform = `translate(${this.panOffset.x}px, ${this.panOffset.y}px) scale(${this.zoom})`;
  }

  render() {
    this.renderBreadcrumbs();
    this.nodesContainer.innerHTML = "";
    this.svg.innerHTML = "";
    
    const rootNode = db.findNodeById(db.data.orgTree, this.activeNodeId);
    if (!rootNode) return;
    
    // Layout nodes into a tree structure
    const layout = this.calculateTreeLayout(rootNode, 150, 50);
    this.drawLayout(layout);
    
    if (typeof lucide !== "undefined") {
      lucide.createIcons();
    }
  }

  renderBreadcrumbs() {
    this.breadcrumbsContainer.innerHTML = "";
    this.breadcrumbs.forEach((crumb, idx) => {
      if (idx > 0) {
        const sep = document.createElement("span");
        sep.className = "breadcrumb-separator";
        sep.textContent = " > ";
        this.breadcrumbsContainer.appendChild(sep);
      }
      
      const item = document.createElement("span");
      item.className = `breadcrumb-item ${idx === this.breadcrumbs.length - 1 ? 'breadcrumb-active' : ''}`;
      item.textContent = crumb.name;
      
      if (idx < this.breadcrumbs.length - 1) {
        item.addEventListener("click", () => {
          this.breadcrumbs = this.breadcrumbs.slice(0, idx + 1);
          this.activeNodeId = crumb.id;
          this.render();
        });
      }
      this.breadcrumbsContainer.appendChild(item);
    });
  }

  calculateTreeLayout(root, startX, startY) {
    const layout = [];
    const levelHeight = 220;
    const cardWidth = 240;
    const cardGap = 80;

    const computePositions = (node, depth, xOffset) => {
      const y = startY + depth * levelHeight;
      let x = xOffset;
      
      const nodeInfo = {
        node: node,
        depth: depth,
        y: y,
        children: []
      };

      if (node.children && node.children.length > 0) {
        let currentX = xOffset;
        node.children.forEach((child) => {
          const childLayout = computePositions(child, depth + 1, currentX);
          nodeInfo.children.push(childLayout);
          currentX += childLayout.totalWidth + cardGap;
        });

        // Center parent over children
        const firstChild = nodeInfo.children[0];
        const lastChild = nodeInfo.children[nodeInfo.children.length - 1];
        x = (firstChild.x + lastChild.x) / 2;
        nodeInfo.totalWidth = currentX - xOffset - cardGap;
      } else {
        nodeInfo.totalWidth = cardWidth;
      }
      
      nodeInfo.x = x;
      layout.push(nodeInfo);
      return nodeInfo;
    };

    computePositions(root, 0, startX);
    return layout;
  }

  drawLayout(layout) {
    layout.forEach((item) => {
      const node = item.node;
      
      // Render card
      const card = document.createElement("div");
      card.className = `org-card glass ${node.statusColor || "emerald"}`;
      card.style.left = `${item.x}px`;
      card.style.top = `${item.y}px`;
      
      const progress = node.progress || 0;
      const headcount = node.headcount || 0;
      
      // Determine Icon
      let icon = "briefcase";
      if (node.type === "OFFICE") icon = "award";
      else if (node.type === "DIVISION") icon = "trending-up";
      else if (node.type === "DEPARTMENT") icon = "users-round";
      else if (node.type === "TEAM") icon = "search";
      
      card.innerHTML = `
        <div class="org-card-icon ${node.id} ${node.type}">
          <i data-lucide="${icon}"></i>
        </div>
        <div class="org-card-title">${node.name}</div>
        <div class="org-card-manager">${node.managerName || "Chưa bổ nhiệm"}</div>
        <div class="org-card-metric">
          <span>Tiến độ:</span>
          <span>${progress}%</span>
        </div>
        <div class="progress-bar-container">
          <div class="progress-bar ${node.statusColor || 'emerald'}" style="width: ${progress}%"></div>
        </div>
        <div style="font-size:10px; color:var(--text-muted); margin-top:8px; text-align:right;">
          Nhân sự: ${headcount}
        </div>
      `;
      
      // Card click event (drill-down & show drawer)
      card.addEventListener("click", (e) => {
        e.stopPropagation();
        
        // Double click/right-click trigger drilldown, single click show drawer
        this.openNodeDrawer(node);
      });

      // Drilldown icon
      if (node.children && node.children.length > 0) {
        const drillBtn = document.createElement("div");
        drillBtn.style.cssText = "position:absolute; bottom:-12px; left:50%; transform:translateX(-50%); width:24px; height:24px; border-radius:50%; background:var(--accent-primary); color:white; display:flex; align-items:center; justify-content:center; cursor:pointer; border:1px solid var(--border-color); font-size:12px; z-index:3;";
        drillBtn.innerHTML = '<i data-lucide="chevron-down" style="width:12px; height:12px;"></i>';
        drillBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.drillDown(node);
        });
        card.appendChild(drillBtn);
      }

      this.nodesContainer.appendChild(card);
      
      // Draw SVG connectors to children
      if (item.children && item.children.length > 0) {
        const parentBottomX = item.x + 120;
        const parentBottomY = item.y + 110; // Approx card height
        
        item.children.forEach((child) => {
          const childTopX = child.x + 120;
          const childTopY = child.y;
          
          // Draw orthogonal path
          const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
          const midY = (parentBottomY + childTopY) / 2;
          const d = `M ${parentBottomX} ${parentBottomY} 
                     C ${parentBottomX} ${midY}, ${childTopX} ${midY}, ${childTopX} ${childTopY}`;
          path.setAttribute("d", d);
          this.svg.appendChild(path);
        });
      }
    });
  }

  drillDown(node) {
    if (!iam.hasDataScopeAccess(node.id)) {
      alert("Bạn không có quyền truy cập dữ liệu của bộ phận này!");
      return;
    }
    this.breadcrumbs.push({ id: node.id, name: node.name });
    this.activeNodeId = node.id;
    this.render();
  }

  openNodeDrawer(node) {
    const drawer = document.getElementById("detail-drawer");
    const overlay = document.getElementById("detail-drawer-overlay");
    const title = document.getElementById("drawer-title");
    const body = document.getElementById("drawer-body-content");
    
    title.textContent = `Chi tiết: ${node.name}`;
    
    // Find manager profile
    const manager = db.data.employees.find(e => e.id === node.managerId);
    
    // Query employees in this department
    const deptEmployees = db.data.employees.filter(e => e.departmentId === node.id);
    
    let employeesHTML = deptEmployees.map(emp => `
      <div class="user-badge" style="margin-bottom: 8px; justify-content: space-between;">
        <div style="display:flex; align-items:center; gap:12px;">
          <img src="${emp.avatar}" style="width:32px; height:32px; border-radius:50%; object-fit:cover;">
          <div>
            <div style="font-size:12px; font-weight:600;">${emp.name}</div>
            <div style="font-size:10px; color:var(--text-muted);">${emp.id}</div>
          </div>
        </div>
        <button class="btn btn-secondary view-emp-btn" data-id="${emp.id}" style="height:28px; padding:0 8px; font-size:11px;">Hồ sơ</button>
      </div>
    `).join("");
    
    if (deptEmployees.length === 0) {
      employeesHTML = `<p style="font-size:12px; color:var(--text-muted);">Không có nhân viên trực thuộc.</p>`;
    }

    body.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:20px;">
        <!-- General Info -->
        <div class="glass" style="padding: 16px; border-radius: 8px;">
          <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase; margin-bottom:12px; font-weight:700;">Quản lý Bộ phận</div>
          ${manager ? `
            <div style="display:flex; align-items:center; gap:16px;">
              <img src="${manager.avatar}" style="width:50px; height:50px; border-radius:50%; object-fit:cover; border:2px solid var(--accent-secondary);">
              <div>
                <div style="font-size:14px; font-weight:700; color:white;">${manager.name}</div>
                <div style="font-size:12px; color:var(--accent-secondary);">${node.managerRole || "Trưởng bộ phận"}</div>
              </div>
            </div>
          ` : `<p style="font-size:12px; color:var(--text-muted);">Chưa bổ nhiệm người quản lý.</p>`}
        </div>

        <!-- Metrics -->
        <div class="glass" style="padding: 16px; border-radius: 8px;">
          <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase; margin-bottom:12px; font-weight:700;">Hiệu suất & Nhân sự</div>
          <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:6px;">
            <span>Tiến độ KPI bộ phận:</span>
            <span style="font-weight:700; color:var(--accent-primary);">${node.progress || 0}%</span>
          </div>
          <div class="progress-bar-container" style="margin-bottom:12px;">
            <div class="progress-bar ${node.statusColor || 'emerald'}" style="width: ${node.progress || 0}%"></div>
          </div>
          <div style="font-size:12px; display:flex; justify-content:space-between;">
            <span>Tổng nhân sự trực thuộc:</span>
            <span style="font-weight:700;">${node.headcount || 0} người</span>
          </div>
        </div>

        <!-- Employees List -->
        <div class="glass" style="padding: 16px; border-radius: 8px;">
          <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase; margin-bottom:12px; font-weight:700;">Danh sách Nhân sự</div>
          <div style="max-height:220px; overflow-y:auto; padding-right:4px;">
            ${employeesHTML}
          </div>
        </div>

        <!-- Department Notes Widget -->
        <div class="glass" style="padding: 16px; border-radius: 8px;" id="dept-notes-container">
          <!-- Rendered by notes component -->
        </div>
      </div>
    `;
    
    // Register employee view workspace links
    body.querySelectorAll(".view-emp-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const empId = e.target.getAttribute("data-id");
        // Close drawer
        drawer.classList.remove("open");
        overlay.style.display = "none";
        
        // Go to workspace view
        window.dispatchEvent(new CustomEvent("eos-navigate-view", { detail: { view: "workspace", employeeId: empId } }));
      });
    });

    // Render department notes
    renderNotesWidget(document.getElementById("dept-notes-container"), "DEPARTMENT", node.id);

    // Show Drawer
    overlay.style.display = "block";
    drawer.classList.add("open");
  }
}

export const companyMap = {
  instance: null,
  init() {
    this.instance = new CompanyMap();
  }
};
