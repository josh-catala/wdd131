const recipes = [
  {
    name: 'Apple Crisp',
    tags: ['Dessert'],
    description:
      "This apple crisp recipe is a simple yet delicious fall dessert that's great served warm with vanilla ice cream.",
    image: './images/apple-crisp.webp',
    rating: 4
  },
  {
    name: 'Black Beans and Rice',
    tags: ['Southwest', 'Entree'],
    description:
      'Black beans and tomatoes served over a bed of rice. Top with cheese and scoop up with tortilla chips for maximum enjoyment.',
    image: './images/black-beans-and-rice.jpg',
    rating: 3
  },
  {
    name: 'Chicken Curry',
    tags: ['Chicken', 'Entree', 'Indian'],
    description:
      'Quick and easy chicken curry made with easy-to-find ingredients.',
    image: './images/chicken-curry.webp',
    rating: 5
  },
  {
    name: 'Chocolate Chip Cookies',
    tags: ['Dessert'],
    description: 'Delicious soft chocolate chip cookies with coconut.',
    image: './images/chocolate-chip-cookies.jpg',
    rating: 5
  },
  {
    name: 'Escalope de Poulet a la Creme',
    tags: ['Chicken', 'Entree'],
    description:
      'A delicious quick and easy creamy chicken dish with mustard, mushrooms, lemon, rice, and green beans.',
    image: './images/escalopes-de-poulet-a-la-creme.webp',
    rating: 4.5
  },
  {
    name: 'Gooseberry Cake with Vanilla Cream and Crumble',
    tags: ['Dessert', 'German'],
    description:
      'This gooseberry cake with crumble is easy to follow, a bit tart, and not too sweet.',
    image: './images/german-gooseberry-cake.jpg',
    rating: 5
  },
  {
    name: 'Oven Roasted Potato Slices',
    tags: ['Potatoes', 'Side'],
    description:
      'Easy and delicious oven-roasted potatoes that go great with almost anything.',
    image: './images/roasted-potatoes.webp',
    rating: 4
  },
  {
    name: 'Sweet Potato Waffles',
    tags: ['Waffles', 'Sweet Potato', 'Side'],
    description:
      'Savory waffles made with sweet potato and a hint of ginger.',
    image: './images/sweet-potato-waffle-md.jpg',
    rating: 4
  }
];

const recipeContainer = document.querySelector('#recipe-container');
const resultsMessage = document.querySelector('#results-message');
const searchForm = document.querySelector('#search-form');
const searchInput = document.querySelector('#search-input');

function createTags(tags) {
  return tags
    .map((tag) => `<span class="recipe-tag">${tag}</span>`)
    .join('');
}

function createRating(rating) {
  const fullStars = Math.floor(rating);
  const emptyStars = 5 - fullStars;
  const stars = '⭐'.repeat(fullStars) + '☆'.repeat(emptyStars);

  return `
    <span class="rating" role="img" aria-label="Rating: ${rating} out of 5 stars">
      <span aria-hidden="true">${stars}</span>
    </span>
  `;
}

function createRecipeTemplate(recipe) {
  return `
    <article class="recipe-card">
      <img
        class="recipe-image"
        src="${recipe.image}"
        alt="Image of ${recipe.name}"
        onerror="this.onerror = null; this.src = 'images/apple-crisp.webp';"
      >
      <div class="recipe-content">
        <div class="recipe-tags">
          ${createTags(recipe.tags)}
        </div>
        <h2>${recipe.name}</h2>
        ${createRating(recipe.rating)}
        <p class="description">${recipe.description}</p>
      </div>
    </article>
  `;
}

function renderRecipes(recipeList) {
  recipeContainer.innerHTML = recipeList
    .sort((firstRecipe, secondRecipe) =>
      firstRecipe.name.localeCompare(secondRecipe.name)
    )
    .map(createRecipeTemplate)
    .join('');

  resultsMessage.textContent =
    recipeList.length === 1
      ? '1 recipe found'
      : `${recipeList.length} recipes found`;
}

function searchRecipes(event) {
  event.preventDefault();

  const query = searchInput.value.trim().toLowerCase();

  const matchingRecipes = recipes.filter((recipe) => {
    const searchableText = [
      recipe.name,
      recipe.description,
      ...recipe.tags
    ]
      .join(' ')
      .toLowerCase();

    return searchableText.includes(query);
  });

  renderRecipes(matchingRecipes);
}

function renderRandomRecipe() {
  const randomIndex = Math.floor(Math.random() * recipes.length);
  renderRecipes([recipes[randomIndex]]);
}

searchForm.addEventListener('submit', searchRecipes);
renderRandomRecipe();

