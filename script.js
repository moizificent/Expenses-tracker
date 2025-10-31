const LS = "expense_premium_v1";
const balanceEl = document.getElementById("balance");
const incomeEl = document.getElementById("income");
const expensesEl = document.getElementById("expenses");
const historyEl = document.getElementById("history");
const txForm = document.getElementById("txForm");
const txType = document.getElementById("txType");
const category = document.getElementById("category");
const description = document.getElementById("description");
const amount = document.getElementById("amount");
const dateInput = document.getElementById("date");
const exportBtn = document.getElementById("exportBtn");
const importBtn = document.getElementById("importBtn");
const importFile = document.getElementById("importFile");
const themeToggle = document.getElementById("themeToggle");
const quickBtn = document.getElementById("quickBtn");
const clearAll = document.getElementById("clearAll");

let transactions = JSON.parse(localStorage.getItem(LS)) || [];

// Chart
const chart = new Chart(document.getElementById("chart"), {
  type: "bar",
  data: { labels: [], datasets: [{ label: "Monthly Net", data: [] }] }
});

function save(){ localStorage.setItem(LS, JSON.stringify(transactions)); render(); }

function add(tx){ transactions.push(tx); save(); }

function render(){
  historyEl.innerHTML = "";
  transactions.sort((a,b)=>b.date-a.date).forEach(t=>{
    const li = document.createElement("li");
    li.innerHTML = `
      <div class="meta">
        <span class="dot ${t.type}"></span>
        <div>${t.description}<br><span class="muted">${t.category} • ${new Date(t.date).toLocaleDateString()}</span></div>
      </div>
      <div class="amount ${t.type==='income'?'positive':'negative'}">
      ${(t.type==='income'?'+':'-')}$${t.amount.toFixed(2)}</div>`;
    historyEl.appendChild(li);
  });

  const inc = transactions.filter(t=>t.type==="income").reduce((a,b)=>a+b.amount,0);
  const exp = transactions.filter(t=>t.type==="expense").reduce((a,b)=>a+b.amount,0);
  balanceEl.textContent = "$" + (inc-exp).toFixed(2);
  incomeEl.textContent = "$" + inc.toFixed(2);
  expensesEl.textContent = "$" + exp.toFixed(2);

  // chart monthly
  const data = Array(12).fill(0);
  const now = new Date();
  transactions.forEach(t=>{
    const d = new Date(t.date);
    const i = 11 - (now.getMonth() - d.getMonth());
    if(i>=0 && i<12) data[i] += (t.type==="income"?t.amount:-t.amount);
  });
  chart.data.labels = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  chart.data.datasets[0].data = data;
  chart.update();
}

txForm.addEventListener("submit", e=>{
  e.preventDefault();
  add({
    id: crypto.randomUUID(),
    type: txType.value,
    category: category.value,
    description: description.value,
    amount: Math.abs(parseFloat(amount.value)),
    date: dateInput.value ? new Date(dateInput.value).getTime() : Date.now()
  });
  txForm.reset();
});

quickBtn.onclick = ()=>add({id:crypto.randomUUID(),type:"expense",category:"Groceries",description:"Auto Item",amount:Math.random()*50+5,date:Date.now()});
clearAll.onclick = ()=>{ if(confirm("Clear all?")){ transactions=[]; save(); }};

exportBtn.onclick = ()=>{
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(transactions)],{type:"application/json"}));
  a.download="backup.json"; a.click();
};

importBtn.onclick = ()=>importFile.click();
importFile.onchange = async e=>{
  const text = await e.target.files[0].text();
  transactions = JSON.parse(text); save();
};

// Theme
if(localStorage.getItem("theme")==="light") document.body.classList.add("light");
themeToggle.checked = document.body.classList.contains("light");
themeToggle.onchange = ()=>{
  document.body.classList.toggle("light");
  localStorage.setItem("theme", document.body.classList.contains("light")?"light":"dark");
};

render();
