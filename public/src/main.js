const VIEW_TITLES = {
  today: "今日计划",
  food: "饮食打卡",
  run: "跑步追踪",
  plan: "AI 减脂计划",
  account: "我的账号",
};

const mealPresets = {
  breakfast: {
    name: "早餐",
    icon: "☕",
    foods: "鸡蛋 / 全麦面包 / 拿铁",
    kcal: 430,
    tags: ["高蛋白", "碳水适中", "已估算"],
  },
  lunch: {
    name: "午餐",
    icon: "◒",
    foods: "鸡胸肉沙拉 / 米饭半份 / 汤",
    kcal: 610,
    tags: ["外食", "蛋白充足", "少油"],
  },
  dinner: {
    name: "晚餐",
    icon: "◐",
    foods: "三文鱼 / 蔬菜 / 红薯",
    kcal: 480,
    tags: ["清淡", "低脂", "建议餐"],
  },
  snack: {
    name: "加餐",
    icon: "✦",
    foods: "希腊酸奶 / 蓝莓",
    kcal: 160,
    tags: ["可选", "低热量"],
  },
};

const state = {
  activeView: "today",
  collapsedMonths: {
    food: new Set(["2026-05"]),
    run: new Set(["2026-05"]),
  },
  profile: {
    gender: "男性",
    currentWeightJin: 160,
    targetWeightJin: 140,
    days: 60,
    dailyBudget: 1650,
    weeklyRunGoal: 20,
    todayWeightJin: 159.2,
    planAdvice: "建议每日 1650 kcal，周跑量 20 km。当前目标偏激进，优先保证蛋白质和睡眠，每 7 天根据体重变化校准。",
  },
  account: {
    loggedIn: false,
    provider: null,
    phone: "",
    displayName: "未登录用户",
    avatarText: "未",
    lastLoginAt: "",
  },
  meals: {
    breakfast: { ...mealPresets.breakfast, uploaded: true, preview: null },
    lunch: { ...mealPresets.lunch, uploaded: true, preview: null },
    dinner: { ...mealPresets.dinner, uploaded: false, kcal: 0, foods: "等待上传晚餐图片", tags: ["待打卡"] },
    snack: { ...mealPresets.snack, uploaded: false, kcal: 0, foods: "可选加餐，上传后估算", tags: ["可选"] },
  },
  run: {
    uploaded: true,
    preview: null,
    distance: 5,
    duration: "00:33:36",
    calories: 293,
    pace: "6'43\"/km",
    heartRate: 149,
    steps: 5932,
    pressure: 2.7,
    weeklyDistance: 12.4,
  },
  foodLogs: [
    { month: "2026-06", monthLabel: "2026年6月", date: "06月08日", weekday: "今天", total: 1040, budget: 1650, net: 747, status: "达标", meals: "早餐 430 / 午餐 610 / 晚餐待上传", advice: "晚餐建议 450-520 kcal" },
    { month: "2026-06", monthLabel: "2026年6月", date: "06月07日", weekday: "周日", total: 1580, budget: 1650, net: 1291, status: "达标", meals: "早餐 390 / 午餐 640 / 晚餐 550", advice: "蛋白质充足，碳水适中" },
    { month: "2026-06", monthLabel: "2026年6月", date: "06月06日", weekday: "周六", total: 1710, budget: 1650, net: 1488, status: "达标", meals: "早餐 420 / 午餐 780 / 晚餐 510", advice: "跑步抵扣后仍在计划内" },
    { month: "2026-06", monthLabel: "2026年6月", date: "06月05日", weekday: "周五", total: 1890, budget: 1650, net: 1890, status: "超额", meals: "早餐 510 / 午餐 830 / 晚餐 550", advice: "外食偏高，次日减少主食" },
    { month: "2026-06", monthLabel: "2026年6月", date: "06月04日", weekday: "周四", total: 1530, budget: 1650, net: 1289, status: "达标", meals: "早餐 360 / 午餐 620 / 晚餐 550", advice: "晚餐结构较稳" },
    { month: "2026-06", monthLabel: "2026年6月", date: "06月03日", weekday: "周三", total: 1620, budget: 1650, net: 1620, status: "达标", meals: "早餐 410 / 午餐 680 / 晚餐 530", advice: "接近额度，夜间不加餐" },
    { month: "2026-05", monthLabel: "2026年5月", date: "05月31日", weekday: "周日", total: 1660, budget: 1650, net: 1410, status: "达标", meals: "早餐 390 / 午餐 720 / 晚餐 550", advice: "运动抵扣后达标" },
    { month: "2026-05", monthLabel: "2026年5月", date: "05月30日", weekday: "周六", total: 1810, budget: 1650, net: 1810, status: "超额", meals: "早餐 430 / 午餐 860 / 晚餐 520", advice: "聚餐热量偏高，次日轻食" },
    { month: "2026-05", monthLabel: "2026年5月", date: "05月29日", weekday: "周五", total: 1490, budget: 1650, net: 1490, status: "达标", meals: "早餐 360 / 午餐 610 / 晚餐 520", advice: "摄入稳定，继续保持" },
  ],
  runLogs: [
    { month: "2026-06", monthLabel: "2026年6月", date: "06月08日", title: "室内跑步", distance: 5, duration: "00:33:36", calories: 293, pace: "6'43\"/km", heartRate: 149, status: "达标" },
    { month: "2026-06", monthLabel: "2026年6月", date: "06月06日", title: "周末轻松跑", distance: 5.2, duration: "00:36:12", calories: 308, pace: "6'58\"/km", heartRate: 143, status: "达标" },
    { month: "2026-06", monthLabel: "2026年6月", date: "06月04日", title: "有氧慢跑", distance: 4.2, duration: "00:29:08", calories: 241, pace: "6'56\"/km", heartRate: 146, status: "稳定" },
    { month: "2026-06", monthLabel: "2026年6月", date: "06月02日", title: "恢复跑", distance: 3.2, duration: "00:22:40", calories: 188, pace: "7'05\"/km", heartRate: 138, status: "低强度" },
    { month: "2026-05", monthLabel: "2026年5月", date: "05月31日", title: "户外节奏跑", distance: 6.1, duration: "00:39:50", calories: 356, pace: "6'32\"/km", heartRate: 151, status: "达标" },
    { month: "2026-05", monthLabel: "2026年5月", date: "05月28日", title: "室内节奏跑", distance: 5, duration: "00:33:36", calories: 293, pace: "6'43\"/km", heartRate: 149, status: "达标" },
    { month: "2026-05", monthLabel: "2026年5月", date: "05月25日", title: "轻松恢复跑", distance: 3.6, duration: "00:25:20", calories: 211, pace: "7'02\"/km", heartRate: 136, status: "低强度" },
  ],
  trends: {
    calories: [1480, 1710, 1580, 1620, 1890, 1530, 1260],
    runs: [3.2, 0, 5, 0, 4.2, 0, 5],
  },
};

const views = {
  today: document.querySelector("#view-today"),
  food: document.querySelector("#view-food"),
  run: document.querySelector("#view-run"),
  plan: document.querySelector("#view-plan"),
  account: document.querySelector("#view-account"),
};
const title = document.querySelector("#view-title");
const toast = document.querySelector("#toast");
const API = {
  enabled: false,
  async getState() {
    const response = await fetch("/api/state", { cache: "no-store" });
    if (!response.ok) throw new Error("state request failed");
    return response.json();
  },
  async uploadMeal(meal, file) {
    const formData = new FormData();
    formData.append("meal", meal);
    formData.append("image", file);
    const response = await fetch("/api/upload/meal", { method: "POST", body: formData });
    if (!response.ok) throw new Error("meal upload failed");
    return response.json();
  },
  async uploadRun(file) {
    const formData = new FormData();
    formData.append("image", file);
    const response = await fetch("/api/upload/run", { method: "POST", body: formData });
    if (!response.ok) throw new Error("run upload failed");
    return response.json();
  },
  async submitPlan(payload) {
    const response = await fetch("/api/plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error("plan submit failed");
    return response.json();
  },
  async login(payload) {
    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error("login failed");
    return response.json();
  },
  async logout() {
    const response = await fetch("/api/logout", { method: "POST" });
    if (!response.ok) throw new Error("logout failed");
    return response.json();
  },
};

function applyServerState(serverState) {
  if (!serverState) return;
  Object.assign(state.profile, serverState.profile || {});
  Object.assign(state.account, serverState.account || {});
  Object.assign(state.meals, serverState.meals || {});
  Object.assign(state.run, serverState.run || {});
  state.foodLogs = serverState.foodLogs || state.foodLogs;
  state.runLogs = serverState.runLogs || state.runLogs;
  state.trends = serverState.trends || state.trends;
}

async function loadServerState() {
  try {
    const payload = await API.getState();
    applyServerState(payload.state);
    API.enabled = true;
  } catch (_error) {
    API.enabled = false;
  }
}

function consumedCalories() {
  return Object.values(state.meals).reduce((total, meal) => total + Number(meal.kcal || 0), 0);
}

function netCalories() {
  return Math.max(0, consumedCalories() - state.run.calories);
}

function remainingCalories() {
  return state.profile.dailyBudget - netCalories();
}

function budgetRatio() {
  return Math.min(1, netCalories() / state.profile.dailyBudget);
}

function formatNumber(value, digits = 0) {
  return Number(value).toLocaleString("zh-CN", { maximumFractionDigits: digits });
}

function mealStatus(meal) {
  if (!meal.uploaded) return "未上传";
  return `AI 估算 ${meal.kcal} kcal`;
}

function monthlyFoodTotal() {
  return currentMonthLogs(state.foodLogs).reduce((total, log) => total + Number(log.net || log.total || 0), 0);
}

function monthlyFoodPassRate() {
  const logs = currentMonthLogs(state.foodLogs);
  const passed = logs.filter((log) => (log.net || log.total) <= log.budget).length;
  return Math.round((passed / logs.length) * 100);
}

function monthlyRunTotal() {
  return currentMonthLogs(state.runLogs).reduce((total, log) => total + Number(log.distance || 0), 0);
}

function monthlyRunPassRate() {
  const weeklyTarget = state.profile.weeklyRunGoal;
  const estimatedMonthlyTarget = weeklyTarget * 4;
  return Math.min(100, Math.round((monthlyRunTotal() / estimatedMonthlyTarget) * 100));
}

function latestMonth(logs) {
  return logs[0]?.month || "2026-06";
}

function currentMonthLogs(logs) {
  const month = latestMonth(logs);
  return logs.filter((log) => log.month === month);
}

function groupLogsByMonth(logs) {
  return logs.reduce((groups, log) => {
    if (!groups.some((group) => group.month === log.month)) {
      groups.push({ month: log.month, label: log.monthLabel, items: [] });
    }
    groups.find((group) => group.month === log.month).items.push(log);
    return groups;
  }, []);
}

function renderMonthAccordion(type, logs, renderItem, summary) {
  return groupLogsByMonth(logs).map((group, groupIndex) => {
    const isCurrent = groupIndex === 0;
    const collapsed = !isCurrent && state.collapsedMonths[type].has(group.month);
    const label = isCurrent ? "本月" : "历史";
    return `
      <article class="month-group ${isCurrent ? "is-current" : ""}">
        <button class="month-toggle" type="button" data-toggle-month="${type}:${group.month}">
          <div>
            <strong>${label} · ${group.label}</strong>
            <span>${summary(group.items)}</span>
          </div>
          <span class="chevron ${collapsed ? "" : "is-open"}">⌄</span>
        </button>
        <div class="record-list ${collapsed ? "is-collapsed" : ""}">
          ${group.items.map(renderItem).join("")}
        </div>
      </article>
    `;
  }).join("");
}

function renderMonthlyStats(type) {
  if (type === "food") {
    return `
      <article class="month-card">
        <div class="month-card__head">
          <div>
            <p class="eyebrow">June Intake</p>
            <h2>本月饮食累计</h2>
          </div>
          <span class="tag green">达标率 ${monthlyFoodPassRate()}%</span>
        </div>
        <div class="month-stats">
          <div><span>净摄入累计</span><strong>${formatNumber(monthlyFoodTotal())}</strong><small>kcal</small></div>
          <div><span>打卡天数</span><strong>${currentMonthLogs(state.foodLogs).length}</strong><small>天</small></div>
          <div><span>平均净摄入</span><strong>${formatNumber(monthlyFoodTotal() / currentMonthLogs(state.foodLogs).length)}</strong><small>kcal</small></div>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width: ${monthlyFoodPassRate()}%"></div></div>
      </article>
    `;
  }
  return `
    <article class="month-card month-card--run">
      <div class="month-card__head">
        <div>
          <p class="eyebrow">June Running</p>
          <h2>本月跑步累计</h2>
        </div>
        <span class="tag green">达标率 ${monthlyRunPassRate()}%</span>
      </div>
      <div class="month-stats">
        <div><span>跑量累计</span><strong>${monthlyRunTotal().toFixed(1)}</strong><small>km</small></div>
        <div><span>跑步次数</span><strong>${currentMonthLogs(state.runLogs).length}</strong><small>次</small></div>
        <div><span>消耗累计</span><strong>${formatNumber(currentMonthLogs(state.runLogs).reduce((sum, log) => sum + log.calories, 0))}</strong><small>kcal</small></div>
      </div>
      <div class="progress-track"><div class="progress-fill" style="width: ${monthlyRunPassRate()}%"></div></div>
    </article>
  `;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function estimatePlan(profile) {
  const currentKg = Number(profile.currentWeightJin || 0) / 2;
  const targetKg = Number(profile.targetWeightJin || 0) / 2;
  const days = Math.max(14, Number(profile.days || 60));
  const loseKg = Math.max(0, currentKg - targetKg);
  const requiredDailyGap = Math.round((loseKg * 7700) / days);
  const estimatedMaintain = Math.round(22 * currentKg * 1.42);
  const safeFoodGap = clamp(Math.round(requiredDailyGap * 0.58), 350, 760);
  const dailyBudget = clamp(Math.round((estimatedMaintain - safeFoodGap) / 10) * 10, 1400, 2200);
  const weeklyRunGoal = clamp(Math.round((requiredDailyGap * 7 * 0.24) / 65), 12, 35);
  const intensity = requiredDailyGap > 1000 ? "偏高" : requiredDailyGap > 650 ? "中高" : "稳健";
  const advice = `AI 建议每日 ${dailyBudget} kcal，周跑量 ${weeklyRunGoal} km。目标强度${intensity}，饮食缺口和跑步消耗分摊执行；若连续 7 天体重下降超过 2 斤，建议上调 100 kcal。`;
  return { dailyBudget, weeklyRunGoal, requiredDailyGap, intensity, advice };
}

function syncPlanToLogs() {
  state.foodLogs = state.foodLogs.map((log) => {
    const net = Number(log.net || log.total || 0);
    const passed = net <= state.profile.dailyBudget;
    return { ...log, budget: state.profile.dailyBudget, status: passed ? "达标" : "超额" };
  });
}

function readPlanDraft() {
  const draft = { ...state.profile };
  document.querySelectorAll("[data-plan-draft]").forEach((input) => {
    draft[input.dataset.planDraft] = Number(input.value || 0);
  });
  return draft;
}

async function submitPlanUpdate() {
  const draft = readPlanDraft();
  if (API.enabled) {
    try {
      const payload = await API.submitPlan(draft);
      applyServerState(payload.state);
      render();
      setView("plan");
      showToast(`AI 已刷新计划：${state.profile.dailyBudget} kcal / 周跑 ${state.profile.weeklyRunGoal} km`);
      return;
    } catch (_error) {
      showToast("后端同步失败，已切换为本地演示模式");
    }
  }
  const estimate = estimatePlan(draft);
  state.profile = {
    ...state.profile,
    currentWeightJin: draft.currentWeightJin,
    targetWeightJin: draft.targetWeightJin,
    days: draft.days,
    todayWeightJin: draft.todayWeightJin,
    dailyBudget: estimate.dailyBudget,
    weeklyRunGoal: estimate.weeklyRunGoal,
    planAdvice: estimate.advice,
  };
  syncPlanToLogs();
  render();
  setView("plan");
  showToast(`AI 已刷新计划：${estimate.dailyBudget} kcal / 周跑 ${estimate.weeklyRunGoal} km`);
}

async function loginAccount(provider) {
  const phoneInput = document.querySelector("[data-login-phone]");
  const phone = (phoneInput?.value || "").trim();
  if (provider === "phone" && !/^1\d{10}$/.test(phone)) {
    showToast("请输入 11 位手机号");
    return;
  }
  const fallbackAccount = provider === "lark"
    ? { loggedIn: true, provider: "lark", phone: "", displayName: "飞书用户", avatarText: "飞", lastLoginAt: new Date().toLocaleString("zh-CN", { hour12: false }) }
    : { loggedIn: true, provider: "phone", phone, displayName: `用户 ${phone.slice(-4)}`, avatarText: phone.slice(-2), lastLoginAt: new Date().toLocaleString("zh-CN", { hour12: false }) };
  if (API.enabled) {
    try {
      const payload = await API.login({ provider, phone });
      applyServerState(payload.state);
      render();
      setView("account");
      showToast(provider === "lark" ? "飞书账号登录成功" : "手机号登录成功");
      return;
    } catch (_error) {
      API.enabled = false;
      showToast("后端登录失败，已切换本地演示模式");
    }
  }
  state.account = fallbackAccount;
  render();
  setView("account");
}

async function logoutAccount() {
  if (API.enabled) {
    try {
      const payload = await API.logout();
      applyServerState(payload.state);
      render();
      setView("account");
      showToast("已退出登录");
      return;
    } catch (_error) {
      API.enabled = false;
    }
  }
  state.account = { loggedIn: false, provider: null, phone: "", displayName: "未登录用户", avatarText: "未", lastLoginAt: "" };
  render();
  setView("account");
  showToast("已退出登录");
}

function getAdvice() {
  const left = remainingCalories();
  const missingRun = Math.max(0, state.profile.weeklyRunGoal - state.run.weeklyDistance);
  if (left < 0) {
    return `今日已超额 ${Math.abs(left)} kcal。建议晚间保持轻食，或安排 25 分钟低强度有氧来拉回净摄入。`;
  }
  if (!state.meals.dinner.uploaded) {
    return `今天还剩 ${left} kcal。晚餐建议控制在 450-520 kcal，以蛋白质和蔬菜为主。`;
  }
  return `今日还剩 ${left} kcal，本周跑步还差 ${missingRun.toFixed(1)} km。保持当前节奏，明天可安排一次轻松跑。`;
}

function ring(progress) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress);
  return `
    <div class="ring-wrap" aria-label="热量进度 ${(progress * 100).toFixed(0)}%">
      <svg viewBox="0 0 132 132" aria-hidden="true">
        <circle class="ring-bg" cx="66" cy="66" r="54" fill="none" stroke-width="10"></circle>
        <circle class="ring-progress" cx="66" cy="66" r="54" fill="none" stroke-width="10" stroke-dasharray="${circumference}" stroke-dashoffset="${offset}"></circle>
      </svg>
      <div class="ring-center">
        <strong>${Math.round(progress * 100)}%</strong>
        <span>净摄入</span>
      </div>
    </div>
  `;
}

function renderHero() {
  const left = remainingCalories();
  const leftLabel = left >= 0 ? "今日还剩" : "今日超额";
  const leftClass = left >= 0 ? "" : " style=\"color: var(--red)\"";
  return `
    <article class="hero-card">
      <div class="hero-content">
        <div class="hero-top">
          <div>
            <p class="score-label">${leftLabel}</p>
            <div class="score-number"${leftClass}>${Math.abs(left)}<span> kcal</span></div>
            <p class="net-number">净摄入 ${formatNumber(netCalories())} kcal</p>
          </div>
          ${ring(budgetRatio())}
        </div>
        <div class="metric-grid">
          <div class="metric"><span>每日额度</span><strong>${state.profile.dailyBudget}</strong></div>
          <div class="metric"><span>已摄入</span><strong>${formatNumber(consumedCalories())}</strong></div>
          <div class="metric"><span>跑步抵扣</span><strong>${state.run.calories}</strong></div>
        </div>
        <div class="ai-card">
          <p><strong>AI 今日建议：</strong>${getAdvice()}</p>
        </div>
      </div>
    </article>
  `;
}

function renderMealCard(key, compact = false) {
  const meal = state.meals[key];
  const tags = meal.tags.map((tag, index) => `<span class="tag ${index === 0 && meal.uploaded ? "green" : ""}">${tag}</span>`).join("");
  return `
    <article class="meal-card" data-meal="${key}">
      <div class="meal-top">
        <div class="meal-visual">${meal.preview ? `<img src="${meal.preview}" alt="${meal.name}图片" />` : `<span>${meal.icon}</span>`}</div>
        <div class="meal-copy">
          <h3>${meal.name}</h3>
          <p>${meal.foods}</p>
          <div class="meal-tags">${tags}</div>
        </div>
        <div class="row-end">
          <div class="kcal">${meal.kcal || "--"}</div>
          <label class="upload-button">
            ${meal.uploaded ? "重传" : "上传"}
            <input type="file" accept="image/*" data-upload-meal="${key}" />
          </label>
        </div>
      </div>
      ${compact ? "" : `<p class="small muted" style="margin: 12px 0 0;">${mealStatus(meal)} · 可在真实版本中接入视觉模型识别食材与份量。</p>`}
    </article>
  `;
}

function renderToday() {
  views.today.innerHTML = `
    ${renderHero()}
    <section class="section">
      <div class="section-head">
        <h2>今日三餐</h2>
        <button class="ghost-button" type="button" data-view-jump="food">全部打卡</button>
      </div>
      <div class="meal-list">
        ${["breakfast", "lunch", "dinner"].map((key) => renderMealCard(key, true)).join("")}
      </div>
    </section>
    <section class="section">
      <div class="run-card today-run-card">
        <div class="run-preview small-preview">${state.run.preview ? `<img src="${state.run.preview}" alt="今日跑步截图" />` : "↗"}</div>
        <div>
          <div class="row-between">
            <div>
              <h2 style="margin-bottom: 4px;">今日跑步</h2>
              <p class="small muted" style="margin: 0;">${state.run.distance.toFixed(2)} km · ${state.run.duration} · ${state.run.calories} kcal</p>
            </div>
            <label class="upload-button">
              上传截图
              <input type="file" accept="image/*" data-upload-run />
            </label>
          </div>
          <div class="today-run-meta">
            <span>配速 ${state.run.pace}</span>
            <span>心率 ${state.run.heartRate} bpm</span>
            <button class="ghost-button" type="button" data-view-jump="run">查看记录</button>
          </div>
        </div>
      </div>
    </section>
    <section class="section">
      <div class="run-card weekly-run-card">
        <div class="row-between">
          <div>
            <h2 style="margin-bottom: 4px;">周目标进度</h2>
            <p class="small muted" style="margin: 0;">已完成 ${state.run.weeklyDistance} / ${state.profile.weeklyRunGoal} km</p>
          </div>
          <button class="ghost-button" type="button" data-view-jump="run">查看</button>
        </div>
        <div class="progress-card" style="margin-top: 13px; padding: 0; background: transparent; border: 0;">
          <div class="progress-track"><div class="progress-fill" style="width: ${Math.min(100, state.run.weeklyDistance / state.profile.weeklyRunGoal * 100)}%"></div></div>
        </div>
      </div>
    </section>
  `;
}

function renderFoodLog(log, index) {
  const isPass = (log.net || log.total) <= log.budget;
  return `
    <article class="list-row ${index === 0 ? "is-current" : ""}">
      <div class="list-date">
        <strong>${log.date}</strong>
        <span>${log.weekday}</span>
      </div>
      <div class="list-main">
        <div class="row-between">
          <h3>${formatNumber(log.net || log.total)} kcal</h3>
          <span class="tag ${isPass ? "green" : "red"}">${log.status}</span>
        </div>
        <p>${log.meals}</p>
        <small>${log.advice}</small>
      </div>
    </article>
  `;
}

function renderFood() {
  const currentLeft = remainingCalories();
  views.food.innerHTML = `
    ${renderMonthlyStats("food")}
    <section class="section upload-strip">
      <div>
        <h2>今日快速打卡</h2>
        <p class="small muted">上传三餐图片后，AI 会估算热量并写入今日记录。当前还剩 ${currentLeft} kcal。</p>
      </div>
      <div class="upload-row">
        ${["breakfast", "lunch", "dinner"].map((key) => `
          <label class="upload-chip">
            <span>${state.meals[key].name}</span>
            <strong>${state.meals[key].uploaded ? `${state.meals[key].kcal || "--"} kcal` : "待上传"}</strong>
            <input type="file" accept="image/*" data-upload-meal="${key}" />
          </label>
        `).join("")}
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <h2>每日打卡列表</h2>
        <span class="tag green">本月 ${currentMonthLogs(state.foodLogs).length} 天</span>
      </div>
      <div class="record-list">
        ${state.foodLogs.map(renderFoodLog).join("")}
      </div>
    </section>

    <div class="quick-actions">
      <button class="primary-button" type="button" data-action="simulate-full-day">一键模拟完整打卡</button>
      <button class="ghost-button" type="button" data-action="adjust-dinner">晚餐轻食建议</button>
    </div>
  `;
}

function renderRunLog(log, index) {
  const tagClass = log.status === "达标" ? "green" : log.status === "低强度" ? "orange" : "blue";
  return `
    <article class="list-row ${index === 0 ? "is-current" : ""}">
      <div class="list-date">
        <strong>${log.date}</strong>
        <span>${log.title}</span>
      </div>
      <div class="list-main">
        <div class="row-between">
          <h3>${log.distance.toFixed(2)} km</h3>
          <span class="tag ${tagClass}">${log.status}</span>
        </div>
        <p>${log.duration} · ${log.calories} kcal · ${log.pace}</p>
        <small>平均心率 ${log.heartRate} bpm</small>
      </div>
    </article>
  `;
}

function renderRun() {
  views.run.innerHTML = `
    ${renderMonthlyStats("run")}

    <section class="section">
      <div class="section-head">
        <h2>跑步记录列表</h2>
        <span class="tag green">本月 ${monthlyRunTotal().toFixed(1)} km</span>
      </div>
      <div class="record-list">
        ${state.runLogs.map(renderRunLog).join("")}
      </div>
    </section>
  `;
}

function renderPlan() {
  const p = state.profile;
  const loseJin = p.currentWeightJin - p.targetWeightJin;
  const estimate = estimatePlan(p);
  views.plan.innerHTML = `
    <article class="plan-hero">
      <p class="eyebrow">AI Fat Loss Plan</p>
      <h2>${p.currentWeightJin}斤 → ${p.targetWeightJin}斤</h2>
      <p>目标 ${p.days} 天减 ${loseJin} 斤。AI 估算理论缺口约 ${estimate.requiredDailyGap} kcal/天，当前计划强度为${estimate.intensity}。</p>
    </article>

    <section class="section plan-card">
      <div class="plan-row"><span>AI 每日热量额度</span><strong>${p.dailyBudget} kcal</strong></div>
      <div class="plan-row"><span>AI 每周跑步计划</span><strong>${p.weeklyRunGoal} km</strong></div>
      <div class="plan-row"><span>今日体重</span><strong>${p.todayWeightJin} 斤</strong></div>
      <div class="plan-row"><span>计划强度</span><strong style="color: ${estimate.intensity === "稳健" ? "var(--green)" : "var(--orange)"};">${estimate.intensity}</strong></div>
      <div class="ai-card"><p><strong>最新 AI 建议：</strong>${p.planAdvice}</p></div>
    </section>

    <section class="section plan-card">
      <div class="section-head">
        <h2>调整计划</h2>
        <span class="tag blue">提交后全局同步</span>
      </div>
      <div class="input-grid">
        <label class="field">当前体重/斤<input type="number" step="0.1" value="${p.currentWeightJin}" data-plan-draft="currentWeightJin" /></label>
        <label class="field">目标体重/斤<input type="number" step="0.1" value="${p.targetWeightJin}" data-plan-draft="targetWeightJin" /></label>
        <label class="field">周期/天<input type="number" value="${p.days}" data-plan-draft="days" /></label>
        <label class="field">今日体重/斤<input type="number" step="0.1" value="${p.todayWeightJin}" data-plan-draft="todayWeightJin" /></label>
      </div>
      <div class="plan-preview" id="plan-preview">
        <span>填写目标后点击提交，AI 会重新估算每日热量额度和跑步计划。</span>
        <strong>${estimate.dailyBudget} kcal / 周跑 ${estimate.weeklyRunGoal} km</strong>
      </div>
      <button class="primary-button submit-plan" type="button" data-action="submit-plan">提交并刷新 AI 计划</button>
      <div class="ai-card"><p><strong>同步范围：</strong>提交后会更新首页热量额度、饮食页达标率、跑步页周目标和趋势页完成率。</p></div>
    </section>
    ${renderTrendContent()}
  `;
}

function renderTrendContent() {
  const maxKcal = Math.max(...state.trends.calories);
  const maxRun = Math.max(...state.trends.runs);
  return `
    <section class="section trend-grid">
      <div class="section-head">
        <h2>趋势报告</h2>
        <span class="tag green">已并入计划</span>
      </div>
      <article class="trend-card">
        <div class="row-between"><h2 style="margin:0;">7天摄入趋势</h2><span class="tag green">合规率 71%</span></div>
        <div class="bars">${state.trends.calories.map((value) => `<div class="bar ${value > state.profile.dailyBudget ? "orange" : ""}" style="height:${Math.max(18, value / maxKcal * 100)}%" title="${value} kcal"></div>`).join("")}</div>
      </article>
      <article class="trend-card">
        <div class="row-between"><h2 style="margin:0;">本周跑量分布</h2><span class="tag blue">${state.run.weeklyDistance} km</span></div>
        <div class="bars">${state.trends.runs.map((value) => `<div class="bar" style="height:${value ? Math.max(18, value / maxRun * 100) : 8}%" title="${value} km"></div>`).join("")}</div>
      </article>
      <article class="trend-card">
        <div class="row-between"><h2 style="margin:0;">连续打卡</h2><strong style="color: var(--green);">6 天</strong></div>
        <div class="week-line">
          <div class="day-dot done">一</div><div class="day-dot done">二</div><div class="day-dot done">三</div><div class="day-dot warn">四</div><div class="day-dot done">五</div><div class="day-dot done">六</div><div class="day-dot">日</div>
        </div>
      </article>
      <article class="plan-card">
        <div class="plan-row"><span>饮食合规率</span><strong>71%</strong></div>
        <div class="plan-row"><span>跑步完成率</span><strong>${Math.round(state.run.weeklyDistance / state.profile.weeklyRunGoal * 100)}%</strong></div>
        <div class="plan-row"><span>距目标体重</span><strong>${(state.profile.todayWeightJin - state.profile.targetWeightJin).toFixed(1)} 斤</strong></div>
      </article>
    </section>
  `;
}

function renderAccount() {
  const account = state.account;
  const providerLabel = account.provider === "lark" ? "飞书账号" : account.provider === "phone" ? "手机号" : "未登录";
  views.account.innerHTML = `
    <article class="account-hero">
      <div class="account-avatar">${account.avatarText || "未"}</div>
      <div>
        <p class="eyebrow">My Account</p>
        <h2>${account.loggedIn ? account.displayName : "登录后同步你的减脂数据"}</h2>
        <p>${account.loggedIn ? `当前使用${providerLabel}登录，数据会保存在当前账号。` : "支持手机号登录，也支持飞书账号一键登录。"}</p>
      </div>
    </article>

    <section class="section plan-card">
      <div class="plan-row"><span>登录状态</span><strong>${account.loggedIn ? "已登录" : "未登录"}</strong></div>
      <div class="plan-row"><span>登录方式</span><strong>${providerLabel}</strong></div>
      <div class="plan-row"><span>账号标识</span><strong>${account.phone || account.displayName || "-"}</strong></div>
      <div class="plan-row"><span>最近登录</span><strong>${account.lastLoginAt || "-"}</strong></div>
    </section>

    <section class="section plan-card">
      <div class="section-head">
        <h2>手机号登录</h2>
        <span class="tag blue">Demo 验证</span>
      </div>
      <label class="field">手机号<input type="tel" inputmode="numeric" maxlength="11" placeholder="请输入手机号" data-login-phone /></label>
      <button class="primary-button submit-plan" type="button" data-action="phone-login">手机号登录</button>
      <p class="small muted" style="margin: 10px 0 0;">当前版本为 Demo 登录，不发送真实短信验证码。</p>
    </section>

    <section class="section plan-card">
      <div class="section-head">
        <h2>飞书账号登录</h2>
        <span class="tag green">企业账号</span>
      </div>
      <p class="small muted">点击后模拟飞书 OAuth 登录。真实上线时可替换为飞书开放平台授权回调。</p>
      <button class="ghost-button lark-login-button" type="button" data-action="lark-login">使用飞书账号登录</button>
    </section>

    ${account.loggedIn ? `<button class="ghost-button logout-button" type="button" data-action="logout">退出登录</button>` : ""}
  `;
}

function render() {
  renderToday();
  renderFood();
  renderRun();
  renderPlan();
  renderAccount();
  bindDynamicEvents();
}

function setView(view) {
  state.activeView = view;
  Object.entries(views).forEach(([key, node]) => node.classList.toggle("is-active", key === view));
  document.querySelectorAll(".nav-item").forEach((button) => button.classList.toggle("is-active", button.dataset.view === view));
  title.textContent = VIEW_TITLES[view];
  document.querySelector(".app-screen").scrollTo({ top: 0, behavior: "smooth" });
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function simulateMealAnalysis(key, file) {
  if (API.enabled) {
    API.uploadMeal(key, file)
      .then((payload) => {
        applyServerState(payload.state);
        render();
        showToast(`${state.meals[key].name}已保存并完成 AI 热量估算`);
      })
      .catch(() => {
        API.enabled = false;
        showToast("上传保存失败，已切换为本地演示模式");
        simulateMealAnalysis(key, file);
      });
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const preset = mealPresets[key] || mealPresets.snack;
    const variance = Math.round((Math.random() * 120) - 30);
    state.meals[key] = {
      ...preset,
      preview: reader.result,
      uploaded: true,
      kcal: Math.max(120, preset.kcal + variance),
      tags: ["AI识别", ...preset.tags.slice(0, 2)],
    };
    render();
    showToast(`${preset.name}已完成 AI 热量估算`);
  };
  reader.readAsDataURL(file);
}

function simulateRunAnalysis(file) {
  if (API.enabled) {
    API.uploadRun(file)
      .then((payload) => {
        applyServerState(payload.state);
        render();
        showToast("今日跑步截图已保存并识别：5.00 km / 293 kcal");
      })
      .catch(() => {
        API.enabled = false;
        showToast("上传保存失败，已切换为本地演示模式");
        simulateRunAnalysis(file);
      });
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    state.run.preview = reader.result;
    state.run.distance = 5;
    state.run.duration = "00:33:36";
    state.run.calories = 293;
    state.run.pace = "6'43\"/km";
    state.run.heartRate = 149;
    state.run.steps = 5932;
    state.run.pressure = 2.7;
    state.run.weeklyDistance = Math.max(state.run.weeklyDistance, 12.4);
    render();
    showToast("跑步截图已模拟识别：5.00 km / 293 kcal");
  };
  reader.readAsDataURL(file);
}

function bindDynamicEvents() {
  document.querySelectorAll("[data-upload-meal]").forEach((input) => {
    input.addEventListener("change", (event) => {
      const file = event.target.files?.[0];
      if (file) simulateMealAnalysis(event.target.dataset.uploadMeal, file);
    });
  });
  document.querySelectorAll("[data-upload-run]").forEach((input) => {
    input.addEventListener("change", (event) => {
      const file = event.target.files?.[0];
      if (file) simulateRunAnalysis(file);
    });
  });
  document.querySelectorAll("[data-view-jump]").forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.viewJump));
  });
  document.querySelectorAll("[data-toggle-month]").forEach((button) => {
    button.addEventListener("click", () => {
      const [type, month] = button.dataset.toggleMonth.split(":");
      if (month === latestMonth(type === "food" ? state.foodLogs : state.runLogs)) return;
      const collapsed = state.collapsedMonths[type];
      if (collapsed.has(month)) collapsed.delete(month);
      else collapsed.add(month);
      render();
      setView(type);
    });
  });
  document.querySelectorAll("[data-plan-draft]").forEach((input) => {
    input.addEventListener("input", () => {
      const draft = { ...state.profile };
      document.querySelectorAll("[data-plan-draft]").forEach((field) => {
        draft[field.dataset.planDraft] = Number(field.value || 0);
      });
      const estimate = estimatePlan(draft);
      const preview = document.querySelector("#plan-preview");
      if (preview) {
        preview.innerHTML = `<span>AI 预估新计划：强度${estimate.intensity}，理论缺口约 ${estimate.requiredDailyGap} kcal/天。</span><strong>${estimate.dailyBudget} kcal / 周跑 ${estimate.weeklyRunGoal} km</strong>`;
      }
    });
  });
  document.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const action = button.dataset.action;
      if (action === "open-plan") setView("plan");
      if (action === "submit-plan") submitPlanUpdate();
      if (action === "phone-login") loginAccount("phone");
      if (action === "lark-login") loginAccount("lark");
      if (action === "logout") logoutAccount();
      if (action === "simulate-full-day") {
        state.meals.dinner = { ...mealPresets.dinner, uploaded: true, preview: null };
        render();
        setView("food");
        showToast("已模拟完成晚餐 AI 估算");
      }
      if (action === "adjust-dinner") {
        state.meals.dinner = { ...mealPresets.dinner, uploaded: true, preview: null, kcal: 420, foods: "虾仁 / 西兰花 / 半根玉米", tags: ["轻食", "高蛋白", "低脂"] };
        render();
        setView("food");
        showToast("已生成 420 kcal 晚餐建议");
      }
    });
  });
}

async function boot() {
  await loadServerState();
  document.querySelectorAll(".nav-item").forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.view));
  });
  render();
}

boot();
