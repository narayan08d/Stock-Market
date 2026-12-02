const STOCK_API =
  "https://stock-market-api-k9vl.onrender.com/api/stocksdata";

const STATS_API =
  "https://stock-market-api-k9vl.onrender.com/api/stocksstatsdata";

const PROFILE_API =
  "https://stock-market-api-k9vl.onrender.com/api/profiledata";

let stockData = null;
let statsData = null;
let profileData = null;

let selectedStock = "AAPL";
let selectedRange = "1mo";

let chartInstance = null;

async function fetchData() {
  try {
    const [stockRes, statRes, profileRes] =
      await Promise.all([
        fetch(STOCK_API),
        fetch(STATS_API),
        fetch(PROFILE_API),
      ]);

    stockData = await stockRes.json();
    statsData = await statRes.json();
    profileData = await profileRes.json();

    renderStockList();
    renderChart(selectedStock, selectedRange);
    renderDetails(selectedStock);

    attachRangeEvents();
  } catch (error) {
    console.error(error);
  }
}

fetchData();

function renderStockList() {
  const stockList =
    document.getElementById("stockList");

  stockList.innerHTML = "";

  const allStocks =
    statsData.stocksStatsData[0];

  Object.keys(allStocks).forEach((stock) => {
    const stockInfo = allStocks[stock];

    const div =
      document.createElement("div");

    div.classList.add("stock-item");

    if (stock === selectedStock) {
      div.classList.add("active");
    }

    const profitClass =
      stockInfo.profit >= 0
        ? "positive"
        : "negative";

    div.innerHTML = `
    <div class="stock-name">
        ${stock}
    </div>

    <div class="stock-book">
        $${stockInfo.bookValue}
    </div>

    <div class="stock-profit ${profitClass}">
        ${stockInfo.profit.toFixed(2)}%
    </div>
`;

    div.addEventListener("click", () => {
      selectedStock = stock;

      renderStockList();

      renderChart(
        selectedStock,
        selectedRange
      );

      renderDetails(selectedStock);
    });

    stockList.appendChild(div);
  });
}

function renderChart(stock, range) {
  const stockRangeData =
    stockData.stocksData[0][stock][range];

  const timestamps =
    stockRangeData.timeStamp;

  const values =
    stockRangeData.value;

  const labels =
    timestamps.map((item) =>
      new Date(item * 1000)
        .toLocaleDateString()
    );

  const high =
    Math.max(...values);

  const low =
    Math.min(...values);

  document.getElementById("highLow")
    .innerHTML =
    `
      <span class="high">
        High: ${high.toFixed(2)}
      </span>

      <span class="low">
        Low: ${low.toFixed(2)}
      </span>
    `;

  const ctx =
    document
      .getElementById("stockChart")
      .getContext("2d");

  if (chartInstance) {
    chartInstance.destroy();
  }

  chartInstance = new Chart(ctx, {
    type: "line",

    data: {
      labels: labels,

      datasets: [
        {
          label: stock,

          data: values,

          borderColor:
            "#38bdf8",

          backgroundColor:
            "rgba(56,189,248,0.15)",

          fill: true,

          tension: 0.3,

          pointRadius: 0,
        },
      ],
    },

    options: {
      responsive: true,

      maintainAspectRatio:
        false,

      plugins: {
        legend: {
          labels: {
            color: "#fff",
          },
        },

        tooltip: {
          callbacks: {
            title: function (
              context
            ) {
              return (
                context[0].label
              );
            },

            label: function (
              context
            ) {
              return (
                stock +
                ": $" +
                context.raw
              );
            },
          },
        },
      },

      scales: {
        x: {
          ticks: {
            color: "#fff",
          },

          grid: {
            color:
              "rgba(255,255,255,0.1)",
          },
        },

        y: {
          ticks: {
            color: "#fff",
          },

          grid: {
            color:
              "rgba(255,255,255,0.1)",
          },
        },
      },
    },
  });
}


function renderDetails(stock) {
  const stats =
    statsData.stocksStatsData[0][stock];

  const profile =
    profileData
      .stocksProfileData[0][stock];

  const profitClass =
    stats.profit >= 0
      ? "positive"
      : "negative";

  document.getElementById(
    "details"
  ).innerHTML = `
        <h2>${stock}</h2>

        <p>
            <strong>Book Value:</strong>
            ${stats.bookValue}
        </p>

        <p class="${profitClass}">
            <strong>Profit:</strong>
            ${stats.profit.toFixed(2)}%
        </p>

        <p>
            <strong>Summary:</strong>
        </p>

        <p>
            ${profile.summary}
        </p>
    `;
}


function attachRangeEvents() {
  const buttons =
    document.querySelectorAll(
      ".range-buttons button"
    );

  buttons.forEach((btn) => {
    btn.addEventListener(
      "click",
      () => {
        buttons.forEach((b) =>
          b.classList.remove(
            "active-btn"
          )
        );

        btn.classList.add(
          "active-btn"
        );

        selectedRange =
          btn.dataset.range;

        renderChart(
          selectedStock,
          selectedRange
        );
      }
    );
  });

  buttons[0].classList.add(
    "active-btn"
  );
}
async function loadCompanyProfile(symbol) {
    const apiKey = "YOUR_API_KEY";

    const response = await fetch(
        `https://financialmodelingprep.com/api/v3/profile/${symbol}?apikey=${apiKey}`
    );

    const data = await response.json();

    if (data.length > 0) {
        document.querySelector(".company-profile h2").textContent =
            `About ${data[0].companyName}`;

        document.getElementById("companyDescription").textContent =
            data[0].description;
    }
}