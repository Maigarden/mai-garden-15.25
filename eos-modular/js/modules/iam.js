/**
 * EOS - Enterprise Operating System
 * Identity & Access Management (IAM) Module
 */

import { db } from "../db.js";

// Role key to User Mapping for simulated log-ins
export const ROLE_USER_MAP = {
  OWNER: "EOS-000",
  CEO: "EOS-001",
  COO: "EOS-002",
  DIRECTOR_SALES: "EOS-003",
  MANAGER_MKT: "EOS-004",
  LEADER_SEO: "EOS-006",
  STAFF_SEO: "EOS-SEO-009",
  GUEST: null // Simulated guest with no user profile
};

class IAMSystem {
  constructor() {
    this.currentUser = null;
    this.currentRoleKey = "CEO"; // Default starting simulated role
    this.init();
  }

  init() {
    const savedRole = localStorage.getItem("EOS_SIMULATED_ROLE") || "CEO";
    this.switchRole(savedRole);
  }

  getCurrentUser() {
    return this.currentUser;
  }

  getCurrentRoleKey() {
    return this.currentRoleKey;
  }

  switchRole(roleKey) {
    this.currentRoleKey = roleKey;
    localStorage.setItem("EOS_SIMULATED_ROLE", roleKey);
    
    const empId = ROLE_USER_MAP[roleKey];
    if (empId) {
      const emp = db.data.employees.find(e => e.id === empId);
      if (emp) {
        this.currentUser = JSON.parse(JSON.stringify(emp));
        
        // Match with title configuration for permissions & scope
        const title = db.data.titles.find(t => t.id === emp.titleId);
        if (title) {
          this.currentUser.permissions = title.permissions;
          this.currentUser.dataScope = title.dataScope;
        } else {
          this.currentUser.permissions = [];
          this.currentUser.dataScope = "PERSONAL";
        }
      } else {
        this.setGuestUser();
      }
    } else {
      this.setGuestUser();
    }

    localStorage.setItem("EOS_CURRENT_USER", JSON.stringify(this.currentUser));
    
    // Dispatch global custom event for views to re-render
    window.dispatchEvent(new CustomEvent("eos-role-changed", { detail: this.currentUser }));
  }

  setGuestUser() {
    this.currentUser = {
      id: "GUEST",
      name: "Khách (Guest)",
      email: "guest@maigarden.com",
      roleCode: "GUEST",
      permissions: [],
      dataScope: "PUBLIC",
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120"
    };
  }

  // Check if current user has a specific permission
  hasPermission(permission) {
    if (!this.currentUser) return false;
    if (this.currentUser.permissions.includes("*")) return true; // Super admin / Owner
    return this.currentUser.permissions.includes(permission);
  }

  // Check if current user has access to data in a department
  hasDataScopeAccess(departmentId, ownerId = null) {
    if (!this.currentUser) return false;
    
    const scope = this.currentUser.dataScope;
    if (scope === "ALL" || scope === "PUBLIC") return true;

    // Personal scope: Can only access if they are the owner
    if (scope === "PERSONAL") {
      return ownerId === this.currentUser.id;
    }

    // Team scope: Can access their own department/team
    if (scope === "TEAM") {
      return departmentId === this.currentUser.departmentId;
    }

    // Department scope: Can access department + its sub-teams
    if (scope === "DEPARTMENT") {
      if (departmentId === this.currentUser.departmentId) return true;
      // Check if departmentId is a sub-department of the user's department
      const userDept = db.findNodeById(db.data.orgTree, this.currentUser.departmentId);
      if (userDept) {
        const subDept = db.findNodeById(userDept, departmentId);
        return subDept !== null;
      }
      return false;
    }

    // Division scope: Can access divisions + its children
    if (scope === "DIVISION") {
      if (departmentId === this.currentUser.departmentId) return true;
      
      // Let's find the user's department node and check if the queried department is a descendant
      const userDeptNode = db.findNodeById(db.data.orgTree, this.currentUser.departmentId);
      if (userDeptNode) {
        const isDescendant = db.findNodeById(userDeptNode, departmentId);
        return isDescendant !== null;
      }
      
      // Also check if the user is in a Division and the queried dept is a child of it
      const parentNode = db.findParentNode(db.data.orgTree, this.currentUser.departmentId);
      if (parentNode) {
        const isDescendant = db.findNodeById(parentNode, departmentId);
        return isDescendant !== null;
      }
    }

    return false;
  }
}

export const iam = new IAMSystem();
