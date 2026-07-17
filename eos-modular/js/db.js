/**
 * EOS - Enterprise Operating System
 * Database Service (LocalStorage Engine)
 */

const STORAGE_KEY = "EOS_MODULAR_DATABASE";

// Default Database Structure for Seed
const SEED_DATA = {
  companyName: "TẬP ĐOÀN CÔNG NGHỆ & ĐẦU TƯ MAI GARDEN",
  shortName: "MAI GARDEN GROUP",
  
  // Organization tree structure
  orgTree: {
    id: "MG",
    name: "TẬP ĐOÀN MAI GARDEN",
    type: "COMPANY",
    managerId: "EOS-001",
    managerName: "Nguyễn Minh Triết",
    managerRole: "Tổng Giám đốc (CEO)",
    managerAvatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=120",
    headcount: 142,
    progress: 78.5,
    statusColor: "emerald",
    parentId: null,
    children: [
      {
        id: "HDQT",
        name: "HỘI ĐỒNG QUẢN TRỊ",
        type: "OFFICE",
        managerId: "EOS-000",
        managerName: "Trần Anh Tuấn",
        managerRole: "Chủ tịch HĐQT (Owner)",
        managerAvatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=120",
        headcount: 5,
        progress: 95.0,
        statusColor: "emerald",
        parentId: "MG",
        children: []
      },
      {
        id: "VPDH",
        name: "BAN ĐIỀU HÀNH",
        type: "OFFICE",
        managerId: "EOS-002",
        managerName: "Phạm Thu Hằng",
        managerRole: "Giám đốc Vận hành (COO)",
        managerAvatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=120",
        headcount: 8,
        progress: 82.0,
        statusColor: "emerald",
        parentId: "MG",
        children: []
      },
      {
        id: "KH-KD",
        name: "KHỐI KINH DOANH",
        type: "DIVISION",
        managerId: "EOS-003",
        managerName: "Trần Hoàng Nam",
        managerRole: "Giám đốc Khối Kinh doanh",
        managerAvatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=120",
        headcount: 54,
        progress: 74.2,
        statusColor: "amber",
        parentId: "MG",
        children: [
          { 
            id: "DEPT-MKT", 
            name: "Phòng Marketing", 
            type: "DEPARTMENT", 
            managerId: "EOS-004", 
            managerName: "Lê Thị Mai", 
            managerRole: "Trưởng phòng Marketing", 
            headcount: 18, 
            progress: 80.1, 
            statusColor: "emerald",
            parentId: "KH-KD",
            children: [
              { 
                id: "TEAM-SEO", 
                name: "Team SEO", 
                type: "TEAM", 
                managerId: "EOS-006", 
                managerName: "Trần Văn Bình", 
                managerRole: "Leader SEO", 
                headcount: 4, 
                progress: 79.8, 
                statusColor: "emerald",
                parentId: "DEPT-MKT",
                children: [] 
              }
            ]
          }
        ]
      }
    ]
  },

  // Titles & Base Permission configurations
  titles: [
    { id: "t-owner", name: "Chủ sở hữu (Owner)", code: "OWNER", hierarchy: 1, permissions: ["*"], dataScope: "ALL" },
    { id: "t-ceo", name: "Tổng Giám đốc (CEO)", code: "CEO", hierarchy: 2, permissions: ["org:write", "employee:write", "kpi:write"], dataScope: "ALL" },
    { id: "t-coo", name: "Giám đốc Vận hành (COO)", code: "COO", hierarchy: 3, permissions: ["org:write", "employee:write", "kpi:write"], dataScope: "ALL" },
    { id: "t-dir", name: "Giám đốc Khối", code: "DIRECTOR", hierarchy: 4, permissions: ["employee:read", "kpi:write"], dataScope: "DIVISION" },
    { id: "t-mgr", name: "Trưởng phòng", code: "MANAGER", hierarchy: 5, permissions: ["employee:read", "kpi:write"], dataScope: "DEPARTMENT" },
    { id: "t-ldr", name: "Trưởng nhóm (Leader)", code: "LEADER", hierarchy: 6, permissions: ["employee:read"], dataScope: "TEAM" },
    { id: "t-stf", name: "Nhân viên (Staff)", code: "STAFF", hierarchy: 7, permissions: [], dataScope: "PERSONAL" },
    { id: "t-gst", name: "Khách (Guest)", code: "GUEST", hierarchy: 8, permissions: [], dataScope: "PUBLIC" }
  ],

  // Employee Directory
  employees: [
    {
      id: "EOS-000",
      name: "Trần Anh Tuấn",
      email: "tuan.ta@maigarden.com",
      phone: "0901234567",
      titleId: "t-owner",
      roleCode: "OWNER",
      departmentId: "HDQT",
      managerId: null,
      avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=120",
      status: "ACTIVE",
      joinDate: "2019-10-10",
      skills: ["Quản trị chiến lược", "Đầu tư tài chính", "M&A"],
      certificates: ["Executive MBA - Stanford", "Bảo mật thông tin CISSP"],
      training: ["Định hướng chiến lược tập đoàn 2026", "Phòng ngừa rủi ro vận hành"],
      leaves: { total: 15, used: 2, pending: 0 },
      timecard: { present: 22, absent: 0, late: 0 }
    },
    {
      id: "EOS-001",
      name: "Nguyễn Minh Triết",
      email: "triet.nm@maigarden.com",
      phone: "0907654321",
      titleId: "t-ceo",
      roleCode: "CEO",
      departmentId: "MG",
      managerId: "EOS-000",
      avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=120",
      status: "ACTIVE",
      joinDate: "2020-01-01",
      skills: ["Điều hành doanh nghiệp", "Kế hoạch tài chính", "Negotiation"],
      certificates: ["CEO Master Class - Harvard Business School"],
      training: ["Vận hành tinh gọn", "Chuyển đổi số toàn diện"],
      leaves: { total: 15, used: 4, pending: 1 },
      timecard: { present: 21, absent: 1, late: 0 }
    },
    {
      id: "EOS-002",
      name: "Phạm Thu Hằng",
      email: "hang.pt@maigarden.com",
      phone: "0911223344",
      titleId: "t-coo",
      roleCode: "COO",
      departmentId: "VPDH",
      managerId: "EOS-001",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=120",
      status: "ACTIVE",
      joinDate: "2020-06-15",
      skills: ["Tối ưu quy trình", "SOP Development", "Project Management"],
      certificates: ["PMP - Project Management Professional", "Lean Six Sigma Black Belt"],
      training: ["Quản trị OKR nâng cao", "Hệ điều hành doanh nghiệp EOS"],
      leaves: { total: 14, used: 3, pending: 0 },
      timecard: { present: 22, absent: 0, late: 0 }
    },
    {
      id: "EOS-003",
      name: "Trần Hoàng Nam",
      email: "nam.th@maigarden.com",
      phone: "0988776655",
      titleId: "t-dir",
      roleCode: "DIRECTOR",
      departmentId: "KH-KD",
      managerId: "EOS-001",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=120",
      status: "ACTIVE",
      joinDate: "2021-03-01",
      skills: ["B2B Sales", "Business Strategy", "Team Building"],
      certificates: ["Strategic Sales Management - Wharton"],
      training: ["Phát triển kênh phân phối", "Khai phá thị trường quốc tế"],
      leaves: { total: 14, used: 5, pending: 0 },
      timecard: { present: 20, absent: 1, late: 1 }
    },
    {
      id: "EOS-004",
      name: "Lê Thị Mai",
      email: "mai.lt@maigarden.com",
      phone: "0933445566",
      titleId: "t-mgr",
      roleCode: "MANAGER",
      departmentId: "DEPT-MKT",
      managerId: "EOS-003",
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=120",
      status: "ACTIVE",
      joinDate: "2021-08-20",
      skills: ["Digital Marketing", "Brand Strategy", "Content Marketing"],
      certificates: ["Google Digital Marketing Certification", "Professional Brand Manager"],
      training: ["Performance Marketing 2026", "Tối ưu hóa phễu chuyển đổi"],
      leaves: { total: 12, used: 2, pending: 0 },
      timecard: { present: 22, absent: 0, late: 0 }
    },
    {
      id: "EOS-006",
      name: "Trần Văn Bình",
      email: "binh.tv@maigarden.com",
      phone: "0955667788",
      titleId: "t-ldr",
      roleCode: "LEADER",
      departmentId: "TEAM-SEO",
      managerId: "EOS-004",
      avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=120",
      status: "ACTIVE",
      joinDate: "2022-02-10",
      skills: ["SEO Technical", "Link Building", "Keyword Analytics"],
      certificates: ["SEMrush Academy SEO Toolkit Course", "Ahrefs Certified Expert"],
      training: ["SEO trong kỷ nguyên AI", "Thuật toán tìm kiếm nâng cao"],
      leaves: { total: 12, used: 6, pending: 0 },
      timecard: { present: 19, absent: 2, late: 1 }
    },
    {
      id: "EOS-SEO-009",
      name: "Nguyễn Văn A",
      email: "a.nv@maigarden.com",
      phone: "0999888777",
      titleId: "t-stf",
      roleCode: "STAFF",
      departmentId: "TEAM-SEO",
      managerId: "EOS-006",
      avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=120",
      status: "ACTIVE",
      joinDate: "2023-05-15",
      skills: ["SEO Copywriting", "On-page Optimization", "Social Media Posting"],
      certificates: ["Hubspot Content Marketing Certificate"],
      training: ["Kỹ năng viết Content chuẩn SEO", "Sử dụng Chat GPT viết bài"],
      leaves: { total: 12, used: 1, pending: 2 },
      timecard: { present: 22, absent: 0, late: 0 }
    }
  ],

  // Job Positions Requirements
  positions: [
    { id: "pos-1", name: "CEO Executive", description: "Điều hành hoạt động doanh nghiệp toàn tập đoàn.", kpi: "KPI Tập đoàn hàng quý > 80%", skills: "Leadership, Finance", managerTitle: "Hội đồng Quản trị" },
    { id: "pos-2", name: "SEO Specialist", description: "Tối ưu hóa thứ hạng website trên công cụ tìm kiếm.", kpi: "Tổng lượt truy cập Organic Traffic tăng 15% hàng tháng", skills: "Technical SEO, Keyword Research", managerTitle: "SEO Leader" },
    { id: "pos-3", name: "Marketing Executive", description: "Lên chiến dịch truyền thông đa kênh.", kpi: "Chi phí chuyển đổi (CAC) giảm 10%", skills: "Branding, Content", managerTitle: "Trưởng phòng Marketing" }
  ],

  // Notes widget data
  notes: [
    { id: "n-1", targetType: "EMPLOYEE", targetId: "EOS-SEO-009", authorId: "EOS-006", authorName: "Trần Văn Bình", content: "A làm việc rất nỗ lực, đã hoàn thành tốt chiến dịch SEO quý 2. Link đến dự án: #seo-q2", attachments: [], createdAt: "2026-07-10T09:30:00Z" },
    { id: "n-2", targetType: "DEPARTMENT", targetId: "DEPT-MKT", authorId: "EOS-004", authorName: "Lê Thị Mai", content: "Phòng cần tập trung đẩy mạnh ngân sách vào kênh Ads trong tháng 8. @Trần Văn Bình lưu ý phối hợp bài viết.", attachments: [], createdAt: "2026-07-12T14:45:00Z" }
  ],

  // Audit Logs for tracking edits
  auditLogs: [
    { id: "log-1", userId: "EOS-001", userName: "Nguyễn Minh Triết", action: "LOGIN", entityName: "SYSTEM", entityId: "SYS", oldValues: null, newValues: null, reason: "Đăng nhập hệ thống", createdAt: "2026-07-17T08:30:00Z" },
    { id: "log-2", userId: "EOS-000", userName: "Trần Anh Tuấn", action: "UPDATE", entityName: "DEPARTMENT", entityId: "DEPT-MKT", oldValues: "Phòng Marketing & Event", newValues: "Phòng Marketing", reason: "Tái cơ cấu tổ chức", createdAt: "2026-07-17T08:45:00Z" }
  ],

  // Recycle Bin soft deleted records
  recycleBin: [
    { id: "rec-1", entityName: "EMPLOYEE", entityId: "EOS-999", recordData: { id: "EOS-999", name: "Nguyễn Văn B", role: "Cộng tác viên" }, deletedAt: "2026-07-15T10:00:00Z" }
  ],

  // Notifications
  notifications: [
    { id: "not-1", userId: "EOS-SEO-009", title: "Có Task mới", content: "Bạn vừa được giao việc 'Tối ưu Onpage Website Mai Garden'", type: "TASK", read: false, createdAt: "2026-07-17T09:00:00Z" },
    { id: "not-2", userId: "EOS-SEO-009", title: "Lịch họp mới", content: "Họp review SEO tuần vào lúc 10h sáng mai", type: "APPROVAL", read: false, createdAt: "2026-07-17T11:30:00Z" }
  ],

  // Forms Builder
  forms: [
    {
      id: "f-leave",
      name: "Đơn xin nghỉ phép",
      code: "LEAVE_REQUEST",
      active: true,
      schema: [
        { type: "text", name: "reason", label: "Lý do xin nghỉ", required: true },
        { type: "date", name: "startDate", label: "Từ ngày", required: true },
        { type: "date", name: "endDate", label: "Đến ngày", required: true },
        { type: "select", name: "type", label: "Loại nghỉ phép", options: ["Phép năm", "Nghỉ không lương", "Nghỉ ốm (BHXH)"], required: true }
      ]
    },
    {
      id: "f-payment",
      name: "Đề nghị thanh toán",
      code: "PAYMENT_REQUEST",
      active: true,
      schema: [
        { type: "text", name: "title", label: "Nội dung thanh toán", required: true },
        { type: "number", name: "amount", label: "Số tiền (VNĐ)", required: true },
        { type: "text", name: "beneficiary", label: "Người thụ hưởng", required: true }
      ]
    }
  ]
};

// Database class helper
class Database {
  constructor() {
    this.data = null;
    this.init();
  }

  init() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.data = JSON.parse(stored);
      } else {
        this.data = JSON.parse(JSON.stringify(SEED_DATA));
        this.save();
      }
    } catch (e) {
      console.error("Local Storage is inaccessible, loading local in-memory DB.", e);
      this.data = JSON.parse(JSON.stringify(SEED_DATA));
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.error("Failed to write to LocalStorage:", e);
    }
  }

  // --- ORG TREE MUTATIONS ---
  findNodeById(node, id) {
    if (node.id === id) return node;
    if (node.children) {
      for (const child of node.children) {
        const found = this.findNodeById(child, id);
        if (found) return found;
      }
    }
    return null;
  }

  findParentNode(node, id) {
    if (node.children) {
      for (const child of node.children) {
        if (child.id === id) return node;
        const parent = this.findParentNode(child, id);
        if (parent) return parent;
      }
    }
    return null;
  }

  addNode(parentNodeId, newNode) {
    const parent = this.findNodeById(this.data.orgTree, parentNodeId);
    if (!parent) return false;
    
    newNode.parentId = parentNodeId;
    newNode.children = [];
    parent.children.push(newNode);
    
    this.logAction("CREATE", "DEPARTMENT", newNode.id, null, newNode, `Thêm bộ phận mới: ${newNode.name}`);
    this.save();
    return true;
  }

  updateNode(id, updatedFields) {
    const node = this.findNodeById(this.data.orgTree, id);
    if (!node) return false;

    const oldValues = JSON.parse(JSON.stringify(node));
    Object.assign(node, updatedFields);
    
    this.logAction("UPDATE", "DEPARTMENT", id, oldValues, node, `Cập nhật thông tin bộ phận: ${node.name}`);
    this.save();
    return true;
  }

  moveNode(nodeId, newParentId) {
    const root = this.data.orgTree;
    const node = this.findNodeById(root, nodeId);
    const oldParent = this.findParentNode(root, nodeId);
    const newParent = this.findNodeById(root, newParentId);
    
    if (!node || !oldParent || !newParent) return false;
    if (this.findNodeById(node, newParentId)) return false; // Prevent cycles

    const oldValues = { parentId: oldParent.id };
    
    // Remove from old parent
    oldParent.children = oldParent.children.filter(c => c.id !== nodeId);
    
    // Add to new parent
    node.parentId = newParentId;
    newParent.children.push(node);

    this.logAction("UPDATE", "DEPARTMENT", nodeId, oldValues, { parentId: newParentId }, `Di chuyển bộ phận ${node.name} sang trực thuộc ${newParent.name}`);
    this.save();
    return true;
  }

  deleteNode(id) {
    const root = this.data.orgTree;
    const parent = this.findParentNode(root, id);
    if (!parent) return false; // Cannot delete MG root node

    const node = this.findNodeById(root, id);
    if (node.children && node.children.length > 0) {
      alert("Không thể xóa bộ phận có chứa bộ phận con! Vui lòng di chuyển các bộ phận con trước.");
      return false;
    }

    // Move to Recycle Bin
    this.data.recycleBin.push({
      id: "rec-" + Date.now(),
      entityName: "DEPARTMENT",
      entityId: id,
      recordData: JSON.parse(JSON.stringify(node)),
      deletedAt: new Date().toISOString()
    });

    // Remove from parent
    parent.children = parent.children.filter(c => c.id !== id);

    this.logAction("DELETE", "DEPARTMENT", id, node, null, `Xóa bộ phận: ${node.name} (Chuyển vào thùng rác)`);
    this.save();
    return true;
  }

  // --- EMPLOYEES MUTATIONS ---
  addEmployee(emp) {
    if (this.data.employees.find(e => e.id === emp.id)) return false;
    this.data.employees.push(emp);
    
    // Increment org tree headcount
    const node = this.findNodeById(this.data.orgTree, emp.departmentId);
    if (node) node.headcount += 1;

    this.logAction("CREATE", "EMPLOYEE", emp.id, null, emp, `Thêm nhân viên mới: ${emp.name}`);
    this.save();
    return true;
  }

  updateEmployee(id, updatedFields) {
    const idx = this.data.employees.findIndex(e => e.id === id);
    if (idx === -1) return false;

    const oldValues = JSON.parse(JSON.stringify(this.data.employees[idx]));
    
    // Handle department transfer headcount adjustment
    if (updatedFields.departmentId && updatedFields.departmentId !== oldValues.departmentId) {
      const oldNode = this.findNodeById(this.data.orgTree, oldValues.departmentId);
      if (oldNode) oldNode.headcount = Math.max(0, oldNode.headcount - 1);
      
      const newNode = this.findNodeById(this.data.orgTree, updatedFields.departmentId);
      if (newNode) newNode.headcount += 1;
    }

    Object.assign(this.data.employees[idx], updatedFields);

    this.logAction("UPDATE", "EMPLOYEE", id, oldValues, this.data.employees[idx], `Cập nhật hồ sơ nhân viên: ${oldValues.name}`);
    this.save();
    return true;
  }

  lockEmployee(id, lockStatus) {
    const emp = this.data.employees.find(e => e.id === id);
    if (!emp) return false;

    emp.status = lockStatus ? "LOCKED" : "ACTIVE";
    this.logAction("UPDATE", "EMPLOYEE", id, { status: lockStatus ? "ACTIVE" : "LOCKED" }, { status: emp.status }, `${lockStatus ? "Khóa" : "Mở khóa"} tài khoản nhân sự: ${emp.name}`);
    this.save();
    return true;
  }

  deleteEmployee(id) {
    const idx = this.data.employees.findIndex(e => e.id === id);
    if (idx === -1) return false;

    const emp = this.data.employees[idx];
    
    // Adjust headcount
    const node = this.findNodeById(this.data.orgTree, emp.departmentId);
    if (node) node.headcount = Math.max(0, node.headcount - 1);

    // Save to Recycle Bin
    this.data.recycleBin.push({
      id: "rec-" + Date.now(),
      entityName: "EMPLOYEE",
      entityId: id,
      recordData: JSON.parse(JSON.stringify(emp)),
      deletedAt: new Date().toISOString()
    });

    this.data.employees.splice(idx, 1);
    this.logAction("DELETE", "EMPLOYEE", id, emp, null, `Xóa tài khoản nhân viên: ${emp.name}`);
    this.save();
    return true;
  }

  // --- TITLES MUTATIONS ---
  addTitle(title) {
    if (this.data.titles.find(t => t.code === title.code)) return false;
    this.data.titles.push(title);
    this.logAction("CREATE", "TITLE", title.id, null, title, `Thêm chức danh mới: ${title.name}`);
    this.save();
    return true;
  }

  updateTitle(id, updatedFields) {
    const idx = this.data.titles.findIndex(t => t.id === id);
    if (idx === -1) return false;

    const oldValues = JSON.parse(JSON.stringify(this.data.titles[idx]));
    Object.assign(this.data.titles[idx], updatedFields);

    this.logAction("UPDATE", "TITLE", id, oldValues, this.data.titles[idx], `Cập nhật chức danh: ${oldValues.name}`);
    this.save();
    return true;
  }

  deleteTitle(id) {
    const idx = this.data.titles.findIndex(t => t.id === id);
    if (idx === -1) return false;

    const title = this.data.titles[idx];
    
    // Check if any employee is using this title
    const inUse = this.data.employees.some(e => e.titleId === id);
    if (inUse) {
      alert("Không thể xóa chức danh này vì đang có nhân viên sở hữu chức danh!");
      return false;
    }

    this.data.titles.splice(idx, 1);
    this.logAction("DELETE", "TITLE", id, title, null, `Xóa chức danh: ${title.name}`);
    this.save();
    return true;
  }

  // --- NOTES MODULE ---
  addNote(note) {
    note.id = "n-" + Date.now();
    note.createdAt = new Date().toISOString();
    this.data.notes.push(note);
    this.save();
    return note;
  }

  getNotes(targetType, targetId) {
    return this.data.notes
      .filter(n => n.targetType === targetType && n.targetId === targetId)
      .sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  // --- AUDIT LOG MODULE ---
  logAction(action, entityName, entityId, oldValues, newValues, description = "") {
    const currentUser = JSON.parse(localStorage.getItem("EOS_CURRENT_USER")) || { id: "EOS-001", name: "Nguyễn Minh Triết" };
    
    const log = {
      id: "log-" + Date.now(),
      userId: currentUser.id,
      userName: currentUser.name,
      action: action, // CREATE, UPDATE, DELETE, RESTORE
      entityName: entityName,
      entityId: entityId,
      oldValues: oldValues ? JSON.stringify(oldValues) : null,
      newValues: newValues ? JSON.stringify(newValues) : null,
      reason: description,
      createdAt: new Date().toISOString()
    };
    
    this.data.auditLogs.unshift(log);
  }

  // --- RECYCLE BIN RECOVERY ---
  restoreRecord(recycleId) {
    const idx = this.data.recycleBin.findIndex(r => r.id === recycleId);
    if (idx === -1) return false;

    const rec = this.data.recycleBin[idx];
    
    if (rec.entityName === "EMPLOYEE") {
      this.addEmployee(rec.recordData);
    } else if (rec.entityName === "DEPARTMENT") {
      const data = rec.recordData;
      // Re-link parent
      this.addNode(data.parentId, data);
    }

    this.data.recycleBin.splice(idx, 1);
    this.logAction("RESTORE", rec.entityName, rec.entityId, null, rec.recordData, `Khôi phục dữ liệu từ thùng rác cho: ${rec.recordData.name}`);
    this.save();
    return true;
  }

  // --- DYNAMIC FORM BUILDER ---
  addForm(form) {
    form.id = "f-" + Date.now();
    form.active = true;
    this.data.forms.push(form);
    this.logAction("CREATE", "FORM", form.id, null, form, `Tạo biểu mẫu động mới: ${form.name}`);
    this.save();
    return true;
  }

  // --- NOTIFICATION MANAGER ---
  addNotification(userId, title, content, type) {
    const notif = {
      id: "not-" + Date.now(),
      userId: userId,
      title: title,
      content: content,
      type: type, // TASK, COMMENT, APPROVAL
      read: false,
      createdAt: new Date().toISOString()
    };
    this.data.notifications.unshift(notif);
    this.save();
    
    // Dispatch system custom event for dynamic updating
    window.dispatchEvent(new CustomEvent("eos-notification-received", { detail: notif }));
  }
}

export const db = new Database();
