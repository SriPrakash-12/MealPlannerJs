// -------------------- INPUTS --------------------
const heightInput = document.getElementById("height");
const weightInput = document.getElementById("weight");
const ageInput = document.getElementById("age");
const genderInput = document.getElementById("gender");
const activityInput = document.getElementById("activity");

const submit = document.getElementById("submitBtn");

// Sections
const cardContainer = document.getElementById("cards-container");
const mealsDetails = document.getElementById("details");
const recipeSection = document.getElementById("recipe-section");
const ingredientSection = document.getElementById("ingredients");
const stepsSection = document.getElementById("steps");
const equipmentSection = document.getElementById("equipment");
const loader = document.getElementById("loader");

// Your API Key (keep as API_KEY to match usage below)
const API_KEY = "bbf6f86a36da4c1ebc9001ccba3e6412";


// -------------------- CALORIE FUNCTION --------------------
const getCalorie = () => {
    let height = +heightInput.value;
    let weight = +weightInput.value;
    let age = +ageInput.value;

    if (!height || !weight || !age) {
        alert("Please fill all fields correctly!");
        return;
    }

    let gender = genderInput.value;
    let physicalActivity = activityInput.value;

    let BMR;

    if (gender === "female") {
        BMR = 655.1 + 9.563 * weight + 1.85 * height - 4.676 * age;
    } else {
        BMR = 66.47 + 13.75 * weight + 5.003 * height - 6.755 * age;
    }

    if (physicalActivity === "light") BMR *= 1.375;
    if (physicalActivity === "moderate") BMR *= 1.55;
    if (physicalActivity === "active") BMR *= 1.725;

    getMeals(Math.floor(BMR));
};


// -------------------- FETCH MEALS --------------------
const getMeals = async (BMR) => {
    // show loader
    if (loader) loader.style.display = "block";
    if (cardContainer) cardContainer.innerHTML = "";
    if (mealsDetails) mealsDetails.innerHTML = "";

    // build URL (use correct API_KEY variable, no stray semicolon/space)
    const url = `https://api.spoonacular.com/mealplanner/generate?timeFrame=day&targetCalories=${BMR}&apiKey=${API_KEY}`;

    try {
        const res = await fetch(url);

        if (!res.ok) {
            alert("API ERROR: " + res.status + "\nYour API key may be expired or limit reached.");
            return;
        }

        const data = await res.json();

        if (!data.meals) {
            alert("No meals found. API limit may be reached.");
            return;
        }

        await generateMealsCard(data);

    } catch (error) {
        console.error(error);
        alert("Something went wrong while fetching meals.");
    } finally {
        // hide loader in all cases
        if (loader) loader.style.display = "none";
    }
};


// -------------------- GENERATE MEALS CARDS --------------------
// -------------------- GENERATE MEALS CARDS --------------------
// -------------------- GENERATE MEALS CARDS (NUTRIENTS ON TOP) --------------------
const generateMealsCard = async (data) => {

    // Show nutrients at the TOP of card section
    let topSection = `
        <div class="col-span-3 bg-white shadow rounded-lg p-5 mb-5 text-center">
            <h1 class="text-2xl font-bold">Your Nutrients</h1>
            <div class="flex justify-center gap-6 mt-3 text-gray-700 font-semibold">
                <p>Calories: ${data.nutrients.calories}</p>
                <p>Carbs: ${data.nutrients.carbohydrates}</p>
                <p>Fat: ${data.nutrients.fat}</p>
                <p>Protein: ${data.nutrients.protein}</p>
            </div>
        </div>
    `;

    let cardsHTML = "";

    for (let meal of data.meals) {
        const detailsUrl = `https://api.spoonacular.com/recipes/${meal.id}/information?apiKey=${API_KEY}`;

        try {
            const detailsRes = await fetch(detailsUrl);
            if (!detailsRes.ok) continue;
            const details = await detailsRes.json();

            cardsHTML += `
                <div id="card-${meal.id}" class="bg-white rounded-xl shadow p-4 hover:shadow-lg transition">
                    <img src="${details.image || ''}"
                        class="w-full h-48 object-cover rounded-lg" alt="${meal.title}">
    
                    <h2 class="text-lg font-bold mt-3">${meal.title}</h2>
                    <p class="text-gray-600">Ready in: ${meal.readyInMinutes} mins</p>
    
                    <button onclick="btnRecipe(${meal.id})"
                        class="mt-3 w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">
                        View Recipe
                    </button>
    
                    <div id="recipe-box-${meal.id}" class="hidden mt-4 p-4 bg-gray-50 rounded-lg"></div>
                </div>
            `;
        } catch (err) {
            console.error(err);
        }
    }

    // grid + nutrients card at top
    cardContainer.className = "grid grid-cols-1 md:grid-cols-3 gap-6 p-6";

    // Add nutrients card + meal cards
    cardContainer.innerHTML = topSection + cardsHTML;
};

// -------------------- RECIPE BUTTON --------------------
// -------------------- RECIPE BUTTON --------------------
const btnRecipe = async (id) => {

    const box = document.getElementById(`recipe-box-${id}`);

    // Toggle open/close
    if (!box.classList.contains("hidden")) {
        box.classList.add("hidden");
        box.innerHTML = "";
        return;
    }

    // Show loader inside card
    box.classList.remove("hidden");
    box.innerHTML = "<p class='text-center text-blue-600 font-semibold'>Loading...</p>";

    try {
        const infoUrl = `https://api.spoonacular.com/recipes/${id}/information?apiKey=${API_KEY}`;
        const infoRes = await fetch(infoUrl);
        if (!infoRes.ok) {
            box.innerHTML = "<p class='text-red-600'>Could not fetch recipe.</p>";
            return;
        }
        const info = await infoRes.json();

        const ingredientsList = (info.extendedIngredients || [])
            .map(i => `<li class="mb-1">${i.original}</li>`)
            .join("");

        const stepsList = (info.analyzedInstructions?.[0]?.steps || [])
            .map(s => `<li class="mb-2">${s.step}</li>`)
            .join("") || "<li>No steps available.</li>";

        box.innerHTML = `
            <h2 class="text-xl font-bold">${info.title}</h2>

            <h3 class="font-semibold mt-3">Ingredients</h3>
            <ul class="list-disc pl-6 text-gray-700">${ingredientsList}</ul>

            <h3 class="font-semibold mt-3">Steps</h3>
            <ol class="list-decimal pl-6 text-gray-700">${stepsList}</ol>
        `;
    } catch (error) {
        console.error(error);
        box.innerHTML = "<p class='text-red-600'>Something went wrong.</p>";
    }
};



// -------------------- BUTTON CLICK --------------------
if (submit) {
    submit.addEventListener("click", getCalorie);
} else {
    console.warn("Submit button not found (id='submitBtn').");
}


