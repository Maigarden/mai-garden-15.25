/**
 * EOS - Enterprise Operating System
 * Calendar Component (Day, Week, Month, Quarter, Year views)
 */

export function renderCalendarWidget(container, employeeId) {
  if (!container) return;

  // Set up local state for date navigation and views
  let currentDate = new Date(2026, 6, 17); // Fixed current date matching metadata: July 17, 2026
  let activeView = "month"; // day, week, month, quarter, year

  // Seed events for the employee
  const events = [
    { date: "2026-07-01", type: "meeting", title: "Họp Định hướng Q3" },
    { date: "2026-07-06", type: "leave", title: "Nghỉ phép năm (Mai)" },
    { date: "2026-07-10", type: "deadline", title: "Nộp báo cáo SEO tháng 6" },
    { date: "2026-07-15", type: "birthday", title: "Sinh nhật Nguyễn Văn A" },
    { date: "2026-07-17", type: "meeting", title: "Họp tổng kết tuần" },
    { date: "2026-07-18", type: "leave", title: "Nghỉ phép năm (A)" },
    { date: "2026-07-24", type: "deadline", title: "Hoàn thiện Audit Technical SEO" },
    { date: "2026-07-28", type: "meeting", title: "Họp 1-1 với Manager" }
  ];

  const render = () => {
    container.innerHTML = `
      <div class="calendar-widget-container glass" style="padding: 16px; border-radius: 8px;">
        <div class="calendar-header">
          <div class="calendar-title-wrapper">
            <h4 class="calendar-title" id="cal-month-title">Tháng 7, 2026</h4>
            <div class="calendar-nav-btns">
              <button class="calendar-nav-btn" id="cal-btn-prev"><i data-lucide="chevron-left"></i></button>
              <button class="calendar-nav-btn" id="cal-btn-next"><i data-lucide="chevron-right"></i></button>
            </div>
          </div>
          
          <div class="calendar-tabs">
            <button class="calendar-tab ${activeView === 'day' ? 'active' : ''}" data-view="day">Ngày</button>
            <button class="calendar-tab ${activeView === 'week' ? 'active' : ''}" data-view="week">Tuần</button>
            <button class="calendar-tab ${activeView === 'month' ? 'active' : ''}" data-view="month">Tháng</button>
            <button class="calendar-tab ${activeView === 'quarter' ? 'active' : ''}" data-view="quarter">Quý</button>
            <button class="calendar-tab ${activeView === 'year' ? 'active' : ''}" data-view="year">Năm</button>
          </div>
        </div>

        <div id="calendar-view-area" style="margin-top: 12px;">
          <!-- Rendering dynamically based on activeView -->
        </div>
      </div>
    `;

    // Bind event handlers
    container.querySelectorAll(".calendar-tab").forEach(tab => {
      tab.addEventListener("click", (e) => {
        activeView = e.target.getAttribute("data-view");
        render();
      });
    });

    document.getElementById("cal-btn-prev").addEventListener("click", () => {
      if (activeView === "month") {
        currentDate.setMonth(currentDate.getMonth() - 1);
      } else if (activeView === "week") {
        currentDate.setDate(currentDate.getDate() - 7);
      } else if (activeView === "day") {
        currentDate.setDate(currentDate.getDate() - 1);
      } else if (activeView === "quarter") {
        currentDate.setMonth(currentDate.getMonth() - 3);
      } else if (activeView === "year") {
        currentDate.setFullYear(currentDate.getFullYear() - 1);
      }
      render();
    });

    document.getElementById("cal-btn-next").addEventListener("click", () => {
      if (activeView === "month") {
        currentDate.setMonth(currentDate.getMonth() + 1);
      } else if (activeView === "week") {
        currentDate.setDate(currentDate.getDate() + 7);
      } else if (activeView === "day") {
        currentDate.setDate(currentDate.getDate() + 1);
      } else if (activeView === "quarter") {
        currentDate.setMonth(currentDate.getMonth() + 3);
      } else if (activeView === "year") {
        currentDate.setFullYear(currentDate.getFullYear() + 1);
      }
      render();
    });

    renderViewContent();

    if (typeof lucide !== "undefined") {
      lucide.createIcons();
    }
  };

  const renderViewContent = () => {
    const viewArea = document.getElementById("calendar-view-area");
    const title = document.getElementById("cal-month-title");
    if (!viewArea) return;

    if (activeView === "month") {
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      title.textContent = `Tháng ${month + 1}, ${year}`;

      // Calculate first day of month and total days
      const firstDay = new Date(year, month, 1).getDay();
      const totalDays = new Date(year, month + 1, 0).getDate();
      const prevMonthTotalDays = new Date(year, month, 0).getDate();

      // Render days header
      const daysHeader = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"].map(d => `<div class="calendar-day-header">${d}</div>`).join("");
      
      // Calculate cells
      let cellsHTML = "";
      
      // Previous month days offset
      const startDayIndex = firstDay === 0 ? 0 : firstDay; // CN = 0
      for (let i = startDayIndex - 1; i >= 0; i--) {
        cellsHTML += `<div class="calendar-day-cell other-month"><div class="calendar-day-number">${prevMonthTotalDays - i}</div></div>`;
      }

      // Current month days
      for (let day = 1; day <= totalDays; day++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const dayEvents = events.filter(e => e.date === dateStr);
        
        const isToday = day === 17 && month === 6 && year === 2026; // Fixed today: July 17, 2026
        
        cellsHTML += `
          <div class="calendar-day-cell ${isToday ? 'today' : ''}">
            <div class="calendar-day-number">${day}</div>
            <div style="display:flex; flex-direction:column; gap:2px; overflow:hidden;">
              ${dayEvents.map(e => `<span class="calendar-event ${e.type}" title="${e.title}">${e.title}</span>`).join("")}
            </div>
          </div>
        `;
      }

      viewArea.innerHTML = `
        <div class="calendar-grid">
          ${daysHeader}
          ${cellsHTML}
        </div>
      `;

    } else {
      // Fallback for simple list view for Day, Week, Quarter, Year
      title.textContent = activeView.toUpperCase() + ` View (${currentDate.getFullYear()})`;
      
      const filteredEvents = events.filter(e => {
        const evDate = new Date(e.date);
        if (activeView === "day") {
          return evDate.toDateString() === currentDate.toDateString();
        } else if (activeView === "week") {
          const diff = Math.abs(currentDate - evDate);
          return diff < 7 * 24 * 60 * 60 * 1000;
        } else if (activeView === "quarter") {
          return evDate.getFullYear() === currentDate.getFullYear() && Math.floor(evDate.getMonth() / 3) === Math.floor(currentDate.getMonth() / 3);
        } else if (activeView === "year") {
          return evDate.getFullYear() === currentDate.getFullYear();
        }
        return false;
      });

      viewArea.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${filteredEvents.map(e => `
            <div class="glass" style="padding:12px; border-radius:6px; display:flex; justify-content:space-between; align-items:center;">
              <div>
                <span class="calendar-event ${e.type}" style="display:inline-block; font-size:10px; padding:2px 8px; border-radius:4px; margin-right:12px; border-left:none;">${e.type.toUpperCase()}</span>
                <span style="font-size:13px; font-weight:600; color:white;">${e.title}</span>
              </div>
              <span style="font-size:11px; color:var(--text-muted);">${e.date}</span>
            </div>
          `).join("") || `<div style="font-size:12px; color:var(--text-muted); text-align:center; padding:24px 0;">Không có sự kiện nào.</div>`}
        </div>
      `;
    }
  };

  render();
}
