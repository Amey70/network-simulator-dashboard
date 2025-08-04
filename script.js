const trafficRates = {
    '08:00': { A: 50, B: 30, C: 40, D: 20, E: 60 },
    '08:15': { A: 55, B: 35, C: 45, D: 25, E: 65 },
    '08:30': { A: 60, B: 40, C: 50, D: 30, E: 70 },
    '08:45': { A: 55, B: 35, C: 45, D: 25, E: 65 },
  };
  
  const links = [
    { from: 'A', to: 'B', capacity: 100 },
    { from: 'A', to: 'C', capacity: 80 },
    { from: 'B', to: 'D', capacity: 70 },
    { from: 'C', to: 'D', capacity: 90 },
    { from: 'C', to: 'E', capacity: 100 },
    { from: 'D', to: 'E', capacity: 60 },
  ];
  
  let currentTime = '08:00';
  let linkUsage = {};
  let queues = {};
  let trafficChart;
  
  function buildGraph() {
    const graph = {};
    links.forEach(({ from, to }) => {
      if (!graph[from]) graph[from] = [];
      graph[from].push(to);
    });
    return graph;
  }
  
  function findShortestPath(graph, start, end) {
    const visited = new Set();
    const queue = [[start]];
  
    while (queue.length > 0) {
      const path = queue.shift();
      const node = path[path.length - 1];
  
      if (node === end) return path;
  
      if (!visited.has(node)) {
        visited.add(node);
        const neighbors = graph[node] || [];
        for (const neighbor of neighbors) {
          queue.push([...path, neighbor]);
        }
      }
    }
  
    return [];
  }
  
  function initializeLinkUsage() {
    linkUsage = {};
    links.forEach(({ from, to }) => {
      linkUsage[`${from}-${to}`] = 0;
    });
  }
  
  function simulateTraffic() {
    const graph = buildGraph();
    const rates = trafficRates[currentTime];
    queues = {};
  
    Object.entries(rates).forEach(([source, rate]) => {
      for (let i = 0; i < rate; i++) {
        let dest;
        do {
          dest = String.fromCharCode(65 + Math.floor(Math.random() * 5)); // A to E
        } while (dest === source);
  
        const path = findShortestPath(graph, source, dest);
        if (!path || path.length < 2) continue;
  
        let blocked = false;
  
        for (let j = 0; j < path.length - 1; j++) {
          const from = path[j];
          const to = path[j + 1];
          const key = `${from}-${to}`;
          const link = links.find(l => l.from === from && l.to === to);
  
          if (linkUsage[key] < link.capacity) {
            linkUsage[key]++;
          } else {
            queues[source] = (queues[source] || 0) + 1;
            blocked = true;
            break;
          }
        }
  
        if (blocked) break;
      }
    });
  
    updateDashboard();
    updateChart();
  }
  
  function updateDashboard() {
    const totalTraffic = Object.values(linkUsage).reduce((a, b) => a + b, 0);
    const totalQueued = Object.values(queues).reduce((a, b) => a + b, 0);
    const nodeCount = Object.keys(trafficRates[currentTime]).length;
  
    document.getElementById("traffic").innerText = `${totalTraffic} pkt/s`;
    document.getElementById("queue").innerText = `${totalQueued} packets`;
    document.getElementById("devices").innerText = `${nodeCount} nodes`;
  }
  
  function updateChart() {
    const labels = Object.keys(linkUsage);
    const data = Object.values(linkUsage);
  
    if (!trafficChart) {
      trafficChart = new Chart(document.getElementById("trafficChart"), {
        type: "bar",
        data: {
          labels,
          datasets: [{
            label: "Link Load",
            data,
            backgroundColor: "#0f172a"
          }]
        },
        options: {
          responsive: true,
          scales: {
            y: {
              beginAtZero: true,
              max: 120
            }
          }
        }
      });
    } else {
      trafficChart.data.datasets[0].data = data;
      trafficChart.update();
    }
  }
  
  // Time selector event
  document.getElementById("timeSelector").addEventListener("change", (e) => {
    currentTime = e.target.value;
    initializeLinkUsage();
    simulateTraffic();
  });
  
  // Tab toggle styling
  document.querySelectorAll(".tab-buttons button").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-buttons button").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });
  
  // Initial simulation run
  initializeLinkUsage();
  simulateTraffic();
  setInterval(() => {
    initializeLinkUsage();
    simulateTraffic();
  }, 2000);
      