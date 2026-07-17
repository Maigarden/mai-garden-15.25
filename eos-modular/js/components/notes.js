/**
 * EOS - Enterprise Operating System
 * Notes Component (Rich Text, @mentions, #hashtags, Attachments)
 */

import { db } from "../db.js";
import { iam } from "../modules/iam.js";

export function renderNotesWidget(container, targetType, targetId) {
  if (!container) return;

  const notesList = db.getNotes(targetType, targetId);
  const currentUser = iam.getCurrentUser();

  container.innerHTML = `
    <div class="notes-container">
      <div style="font-size:12px; font-weight:700; color:var(--text-muted); text-transform:uppercase; margin-bottom:8px;">Ghi chú & Phản hồi</div>
      
      <!-- Notes Editor Box -->
      <div class="notes-editor-wrapper">
        <textarea class="notes-editor" id="note-input-textarea" placeholder="Nhập ghi chú mới... Dùng @tên để nhắc người khác, #hashtag để phân loại..."></textarea>
        
        <div class="notes-editor-toolbar">
          <div class="notes-editor-tools">
            <button class="note-tool-btn" id="note-tool-emoji" title="Chèn Emoji"><i data-lucide="smile"></i></button>
            <button class="note-tool-btn" id="note-tool-attach" title="Đính kèm file"><i data-lucide="paperclip"></i></button>
            <button class="note-tool-btn" id="note-tool-tag" title="Nhắc tên (@)"><i data-lucide="at-sign"></i></button>
          </div>
          <button class="btn btn-primary" id="btn-submit-note" style="height:28px; padding:0 12px; font-size:11px;">Gửi</button>
        </div>
      </div>

      <!-- Notes Feed -->
      <div class="notes-list" id="notes-feed-list">
        <!-- Rendered dynamically -->
      </div>
    </div>
  `;

  const feed = document.getElementById("notes-feed-list");
  const textarea = document.getElementById("note-input-textarea");

  // Function to render feed items
  const renderFeed = () => {
    const items = db.getNotes(targetType, targetId);
    feed.innerHTML = items.map(note => {
      // Parse content to format @mentions and #hashtags
      let htmlContent = note.content;
      
      // Highlight @mentions
      htmlContent = htmlContent.replace(/@([A-ZÀ-Ỹa-zà-ỹ0-9\s]+?)(?=\s|$|[.,!])/g, '<span style="color:var(--accent-secondary); font-weight:600;">@$1</span>');
      
      // Highlight #hashtags
      htmlContent = htmlContent.replace(/#([a-zA-Z0-9\-]+)/g, '<a href="#" style="color:var(--accent-primary); font-weight:500;">#$1</a>');

      return `
        <div class="note-card">
          <div class="note-card-header">
            <span class="note-author">${note.authorName}</span>
            <span>${new Date(note.createdAt).toLocaleString()}</span>
          </div>
          <div class="note-content">${htmlContent}</div>
        </div>
      `;
    }).join("");
    
    if (items.length === 0) {
      feed.innerHTML = `<div style="font-size:12px; color:var(--text-muted); text-align:center; padding:12px 0;">Chưa có ghi chú nào cho đối tượng này.</div>`;
    }
  };

  renderFeed();

  // Event handlers
  document.getElementById("btn-submit-note").addEventListener("click", () => {
    const text = textarea.value.trim();
    if (!text) return;

    // Detect mentions in the text
    const mentions = text.match(/@([A-ZÀ-Ỹa-zà-ỹ0-9\s]+?)(?=\s|$|[.,!])/g) || [];
    
    // Add Note to Database
    db.addNote({
      targetType: targetType,
      targetId: targetId,
      authorId: currentUser.id,
      authorName: currentUser.name,
      content: text,
      attachments: []
    });

    // Send notifications to mentioned employees
    mentions.forEach(mention => {
      const cleanName = mention.replace("@", "").trim();
      const emp = db.data.employees.find(e => e.name.toLowerCase().includes(cleanName.toLowerCase()));
      if (emp && emp.id !== currentUser.id) {
        db.addNotification(emp.id, `Bạn được nhắc tên`, `${currentUser.name} đã nhắc đến bạn trong một ghi chú.`, "COMMENT");
      }
    });

    textarea.value = "";
    renderFeed();
  });

  // Editor toolbar button shortcuts
  document.getElementById("note-tool-emoji").addEventListener("click", () => {
    textarea.value += " 😊";
    textarea.focus();
  });

  document.getElementById("note-tool-attach").addEventListener("click", () => {
    const file = prompt("Nhập tên tệp tin giả lập đính kèm:");
    if (file) {
      textarea.value += ` [Tệp đính kèm: ${file}]`;
      textarea.focus();
    }
  });

  document.getElementById("note-tool-tag").addEventListener("click", () => {
    // Show a prompt to select employee to mention
    const options = db.data.employees.map(e => e.name).join(", ");
    const name = prompt(`Nhập tên nhân viên cần nhắc (${options}):`);
    if (name) {
      textarea.value += ` @${name}`;
      textarea.focus();
    }
  });

  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }
}
