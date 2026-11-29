// ======================================
// SMART SHOPPING BUDGET OPTIMIZER
// ======================================

// Initial sample products

let products = [
    { name: "Headphones", price: 2000, value: 90 },
    { name: "Shoes", price: 1500, value: 80 },
    { name: "Watch", price: 2500, value: 95 },
    { name: "Backpack", price: 1000, value: 60 },
    { name: "Keyboard", price: 1200, value: 75 },
    { name: "Mouse", price: 500, value: 40 }
];

let allResults = {};


// ======================================
// DISPLAY PRODUCTS
// ======================================

function displayProducts() {

    const list = document.getElementById("productList");

    list.innerHTML = "";

    products.forEach((product, index) => {

        list.innerHTML += `
            <tr>
                <td>${escapeHTML(product.name)}</td>
                <td>₹${product.price}</td>
                <td>${product.value}</td>
                <td>
                    <button class="delete-btn"
                    onclick="deleteProduct(${index})">
                    Remove
                    </button>
                </td>
            </tr>
        `;

    });
}


// Prevent HTML injection in product names

function escapeHTML(value) {

    return value.replace(/[&<>"']/g, function(char) {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[char];

    });
}


// ======================================
// ADD PRODUCT
// ======================================

function addProduct() {

    const name = document.getElementById("productName").value.trim();

    const price = Number(document.getElementById("productPrice").value);

    const value = Number(document.getElementById("productValue").value);

    const message = document.getElementById("message");

    if (!name || !Number.isSafeInteger(price) || price <= 0 ||
        !Number.isSafeInteger(value) || value <= 0) {

        message.style.color = "#ff7070";
        message.innerText = "Please enter a valid product name, positive whole-number price and value.";

        return;
    }

    products.push({
        name: name,
        price: price,
        value: value
    });

    document.getElementById("productName").value = "";
    document.getElementById("productPrice").value = "";
    document.getElementById("productValue").value = "";

    message.style.color = "#4ade80";
    message.innerText = "Product added successfully!";

    displayProducts();

    resetResults();
}


// ======================================
// DELETE PRODUCT
// ======================================

function deleteProduct(index) {

    products.splice(index, 1);

    displayProducts();

    resetResults();

    document.getElementById("message").innerText =
        "Product removed successfully.";
}


// ======================================
// VALIDATE INPUT
// ======================================

function validateInput() {

    const budget = Number(document.getElementById("budget").value);

    if (!Number.isSafeInteger(budget) || budget <= 0) {

        alert("Please enter a valid positive whole-number budget.");

        return false;
    }

    if (products.length === 0) {

        alert("Please add at least one product.");

        return false;
    }

    if (products.length > 20) {

        alert("For this educational demo, use a maximum of 20 products.");

        return false;
    }

    return true;
}


// ======================================
// HELPER FUNCTION
// ======================================

function createResult(selected, timeComplexity, spaceComplexity) {

    const totalCost = selected.reduce(
        (sum, p) => sum + p.price, 0
    );

    const totalValue = selected.reduce(
        (sum, p) => sum + p.value, 0
    );

    return {
        selected: selected,
        cost: totalCost,
        value: totalValue,
        remaining: Number(document.getElementById("budget").value) - totalCost,
        time: timeComplexity,
        space: spaceComplexity
    };
}


// ======================================
// 1. BRUTE FORCE ALGORITHM
// ======================================

function bruteForce(budget) {

    let bestValue = 0;
    let bestItems = [];

    function explore(index, currentCost, currentValue, selected) {

        // All products have been checked

        if (index === products.length) {

            if (currentValue > bestValue) {

                bestValue = currentValue;
                bestItems = [...selected];

            }

            return;
        }

        // Option 1: Exclude current product

        explore(
            index + 1,
            currentCost,
            currentValue,
            selected
        );

        // Option 2: Include current product if budget allows

        if (currentCost + products[index].price <= budget) {

            selected.push(products[index]);

            explore(
                index + 1,
                currentCost + products[index].price,
                currentValue + products[index].value,
                selected
            );

            selected.pop();
        }
    }

    explore(0, 0, 0, []);

    return createResult(bestItems, "O(n × 2ⁿ)", "O(n)");
}


// ======================================
// 2. GREEDY ALGORITHM
// ======================================

function greedy(budget) {

    // Calculate value / price ratio

    const sorted = [...products].sort((a, b) => {

        return (b.value / b.price) - (a.value / a.price);

    });

    let selected = [];
    let remaining = budget;

    for (let product of sorted) {

        if (product.price <= remaining) {

            selected.push(product);

            remaining -= product.price;

        }
    }

    return createResult(selected, "O(n log n)", "O(n)");
}


// ======================================
// 3. DYNAMIC PROGRAMMING
// ======================================

function dynamicProgramming(budget) {

    const n = products.length;

    // Create DP table

    const dp = Array.from(
        { length: n + 1 },
        () => Array(budget + 1).fill(0)
    );

    // Fill the table

    for (let i = 1; i <= n; i++) {

        const price = products[i - 1].price;

        const value = products[i - 1].value;

        for (let w = 0; w <= budget; w++) {

            // Do not select the product

            dp[i][w] = dp[i - 1][w];

            // Select the product if affordable

            if (price <= w) {

                dp[i][w] = Math.max(

                    dp[i - 1][w],

                    value + dp[i - 1][w - price]

                );
            }
        }
    }

    // Find selected products from DP table

    let selected = [];

    let w = budget;

    for (let i = n; i > 0; i--) {

        if (dp[i][w] !== dp[i - 1][w]) {

            selected.push(products[i - 1]);

            w -= products[i - 1].price;

        }
    }

    return createResult(
        selected,
        "O(n × B)",
        "O(n × B)"
    );
}


// ======================================
// 4. BACKTRACKING ALGORITHM
// ======================================

function backtracking(budget) {

    let bestValue = 0;

    let bestItems = [];

    function search(index, currentCost, currentValue, selected) {

        // Prune: Exceeding budget is not allowed

        if (currentCost > budget) {
            return;
        }

        // Update best solution

        if (currentValue > bestValue) {

            bestValue = currentValue;

            bestItems = [...selected];
        }

        // Stop after all products are considered

        if (index === products.length) {
            return;
        }

        // Option 1: Include product

        selected.push(products[index]);

        search(
            index + 1,
            currentCost + products[index].price,
            currentValue + products[index].value,
            selected
        );

        selected.pop();

        // Option 2: Exclude product

        search(
            index + 1,
            currentCost,
            currentValue,
            selected
        );
    }

    search(0, 0, 0, []);

    return createResult(bestItems, "O(2ⁿ)", "O(n)");
}


// ======================================
// RUN ALL FOUR ALGORITHMS
// ======================================

function compareAll() {

    if (!validateInput()) {
        return;
    }

    const budget = Number(document.getElementById("budget").value);

    allResults = {

        brute: bruteForce(budget),

        greedy: greedy(budget),

        dp: dynamicProgramming(budget),

        backtracking: backtracking(budget)

    };

    displayComparison();

    showAlgorithm(
        "brute",
        document.querySelector(".tab")
    );

    document.getElementById("comparison").scrollIntoView({
        behavior: "smooth"
    });

}


// ======================================
// DISPLAY ALGORITHM COMPARISON
// ======================================

function displayComparison() {

    const tbody = document.getElementById("comparisonResults");

    tbody.innerHTML = "";

    const names = {

        brute: "Brute Force",

        greedy: "Greedy",

        dp: "Dynamic Programming",

        backtracking: "Backtracking"

    };

    for (let key in allResults) {

        const result = allResults[key];

        const selectedNames = result.selected.length

            ? result.selected.map(p => escapeHTML(p.name)).join(", ")

            : "No products";

        tbody.innerHTML += `

            <tr>

                <td>${names[key]}</td>

                <td>${selectedNames}</td>

                <td>₹${result.cost}</td>

                <td>${result.value}</td>

                <td>${result.time}</td>

            </tr>

        `;
    }

    // Find algorithm with highest value

    let bestKey = Object.keys(allResults).reduce((a, b) => {

        return allResults[b].value > allResults[a].value ? b : a;

    });

    const best = allResults[bestKey];

    document.getElementById("bestResult").innerHTML = `

        <div class="result-box">

            <h3>🏆 Best Shopping Result</h3>

            <p><b>Algorithm:</b> ${names[bestKey]}</p>

            <p><b>Selected Products:</b>
            ${best.selected.length
                ? best.selected.map(p => escapeHTML(p.name)).join(", ")
                : "No products"}
            </p>

            <p><b>Total Shopping Cost:</b> ₹${best.cost}</p>

            <p><b>Maximum Product Value:</b> ${best.value}</p>

            <p><b>Remaining Budget:</b> ₹${best.remaining}</p>

        </div>

    `;
}


// ======================================
// SHOW ALGORITHM EXPLANATION
// ======================================

function showAlgorithm(type, button) {

    document.querySelectorAll(".tab").forEach(tab => {

        tab.classList.remove("active");

    });

    if (button) {
        button.classList.add("active");
    }

    const details = document.getElementById("algorithmDetails");

    const explanations = {

        brute: {

            name: "Brute Force Algorithm",

            steps: [

                "Start with the first product.",

                "Consider two choices: include or exclude the product.",

                "Generate every possible product combination.",

                "Calculate the total price and value of each combination.",

                "Ignore combinations that exceed the budget.",

                "Select the combination with the highest total value."

            ],

            time: "O(n × 2ⁿ)",

            space: "O(n)",

            description: "Brute Force checks all possible combinations to find the optimal shopping solution."

        },

        greedy: {

            name: "Greedy Algorithm",

            steps: [

                "Calculate the value-to-price ratio of every product.",

                "Sort products from highest ratio to lowest ratio.",

                "Start with the full shopping budget.",

                "Select a product if its price fits the remaining budget.",

                "Continue until all products are checked.",

                "Display the selected products and their total value."

            ],

            time: "O(n log n)",

            space: "O(n)",

            description: "Greedy makes a locally best choice at each step. It is fast but may not produce the globally optimal result."

        },

        dp: {

            name: "Dynamic Programming",

            steps: [

                "Create a table using products and budget values.",

                "Start with zero products and zero budget.",

                "For each product, consider including or excluding it.",

                "Store the maximum possible value for each budget.",

                "Complete the table using previous results.",

                "Trace back through the table to find the selected products."

            ],

            time: "O(n × B)",

            space: "O(n × B)",

            description: "Dynamic Programming stores previous results to avoid solving the same smaller problems repeatedly."

        },

        backtracking: {

            name: "Backtracking Algorithm",

            steps: [

                "Start from the first product.",

                "Explore the option of selecting the product.",

                "Check whether the selected products exceed the budget.",

                "If the budget is exceeded, stop exploring that branch.",

                "Explore the option of not selecting the product.",

                "Keep the best valid combination found."

            ],

            time: "O(2ⁿ)",

            space: "O(n)",

            description: "Backtracking explores possible selections and immediately abandons branches that exceed the budget."

        }

    };

    const algorithm = explanations[type];

    let html = `

        <h3>${algorithm.name}</h3>

        <p>${algorithm.description}</p>

        <h4>How it works - Step by Step</h4>

        <ul>

            ${algorithm.steps.map(step => `<li>${step}</li>`).join("")}

        </ul>

        <span class="complexity">
            Time: ${algorithm.time}
        </span>

        <span class="complexity">
            Space: ${algorithm.space}
        </span>

    `;

    if (allResults[type]) {

        const result = allResults[type];

        html += `

            <div class="result-box">

                <h3>📊 Your Algorithm Result</h3>

                <p><b>Selected Products:</b>
                ${result.selected.length
                    ? result.selected.map(p => escapeHTML(p.name)).join(", ")
                    : "No products"}
                </p>

                <p><b>Total Cost:</b> ₹${result.cost}</p>

                <p><b>Total Value:</b> ${result.value}</p>

                <p><b>Remaining Budget:</b> ₹${result.remaining}</p>

            </div>

        `;

    } else {

        html += `<p style="color:#a78bfa; margin-top:15px;">
        Click RUN ALL ALGORITHMS to calculate your results.
        </p>`;

    }

    details.innerHTML = html;

}


// ======================================
// RESET OLD RESULTS WHEN INPUT CHANGES
// ======================================

function resetResults() {

    allResults = {};

    document.getElementById("comparisonResults").innerHTML = `

        <tr>
            <td colspan="5">Run all algorithms to see the comparison.</td>
        </tr>

    `;

    document.getElementById("bestResult").innerHTML = "";

    showAlgorithm("brute", document.querySelector(".tab"));

}


// ======================================
// INITIALIZE WEBSITE
// ======================================

displayProducts();