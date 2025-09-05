// Getting DOM Single/Multiple Elements
const getEl = (selector, all = false) => {
  return all
    ? document.querySelectorAll(selector)
    : document.querySelector(selector);
};

// DOM Selector
const newsContainer = getEl("#news-container");

// Container Cleaner Function
const clearContainer = (element) => {
  if (element) element.innerHTML = "";
};

// Spinner
const spinner = () => {
  newsContainer.innerHTML = `
        <div class="col-span-full flex justify-center items-center">
          <span class="loading loading-dots loading-xl"></span>
        </div>
  `;
};

// Category Border Add/Remove Function
const addBorderBottom = (id) => {
  const navLinks = getEl("#category-container li a", true);

  navLinks.forEach((a) => {
    a.classList.replace("border-b-red-600", "border-b-transparent");
  });

  const navLink = getEl(`#${id} a`);
  navLink.classList.replace("border-b-transparent", "border-b-red-600");
};

// Fetching Categories
(async () => {
  try {
    const url = "https://news-api-fs.vercel.app/api/categories";
    const response = await fetch(url);
    const data = await response.json();
    const categories = data.categories;
    if (categories) {
      showCategories(categories);
    }
  } catch (error) {
    console.error("Error fetching categories:", error);
  }
})();

// Fetching Articles by Categories
const loadArticles = async (id) => {
  spinner();
  try {
    const url = `https://news-api-fs.vercel.app/api/categories/${id}`;
    const response = await fetch(url);

    if (response.ok === true) {
      const data = await response.json();
      const articles = data.articles;

      addBorderBottom(id);
      showArticles(articles);
    } else {
      window.location = "./server-error.html";
      return;
    }
  } catch (error) {
    console.error("Error fetching articles:", error);
  }
};

// Fetching Article Details by Categories
const loadArticleDetails = async (id) => {
  spinner();
  try {
    const url = `https://news-api-fs.vercel.app/api/news/${id}`;
    const response = await fetch(url);

    if (response.ok === true) {
      const data = await response.json();
      const article = data.article;
      showArticleDetails(article);
    } else {
      window.location = "./server-error.html";
      return;
    }
  } catch (error) {
    console.error("Error fetching article:", error);
  }
};

// Showing Categories
const showCategories = (categories) => {
  const categoryContainer = getEl("#category-container");
  clearContainer(categoryContainer);

  categories.forEach((category) => {
    const { id, title } = category;

    const a = document.createElement("a");
    a.className =
      "py-1.5 border-b-transparent hover:border-b-red-600 border-b-4 inline-block";
    a.href = "#";
    a.textContent = title;

    const li = document.createElement("li");
    li.addEventListener("click", () => loadArticles(id));
    li.appendChild(a);
    li.id = id;

    categoryContainer.append(li);
  });
};

// Showing News Articles
const showArticles = (articles) => {
  clearContainer(newsContainer);

  if (articles.length === 0) {
    newsContainer.innerHTML = `
      <div class="flex items-center p-16 col-span-full">
        <div class="container flex flex-col items-center">
            <div class="flex flex-col gap-6 max-w-md text-center">
                <h2 class="font-extrabold text-9xl text-gray-600">
                    <span class="sr-only">Error</span>404
                </h2>
                <p class="text-2xl md:text-3xl">
                    Sorry, we couldn't find news for this category.
                </p>
            </div>
        </div>
    </div>
      `;
    return;
  }

  articles.forEach((article, i) => {
    const {
      id,
      title,
      image: { alt, srcset },
      time,
    } = article;

    newsContainer.innerHTML += `
          <!-- Article - ${i + 1} -->
          <article id="${id}" class="article max-w-[288px] sm:max-w-full mx-auto sm:mx-0 shadow-md border border-gray-300 rounded-lg overflow-hidden cursor-pointer group">
            <figure>
              <img src="${srcset[5].url}" alt="${alt}" />
            </figure>
            <div class="p-3.5 space-y-1">
              <h4 class="text-xl font-bold group-hover:underline">${
                title ? title : "শিরোনাম খুজে পাওয়া যায়নি"
              }</h4>
              <span class="text-sm font-semibold opacity-50">${
                time ? time : "সময় খুজে পাওয়া যায়নি"
              }</span>
            </div>
          </article>
    `;
  });
};

// Showing News Article Details
const showArticleDetails = (article) => {
  const { title, timestamp, content, images } = article;
  const highlightContent = content.slice(0, 1).toString();
  const filteredContent = content
    .filter((con) => con !== highlightContent)
    .join("");

  newsContainer.innerHTML = `
      <article class="col-span-full space-y-5">
          <h1 class="text-5xl font-bold">${
            title ? title : "শিরোনাম খুজে পাওয়া যায়নি"
          }</h1>
          <figure>
            <img src="${images[0].url}" alt="" />
          </figure>
          <span class="text-lg opacity-50">${
            timestamp ? timestamp : "সময় খুজে পাওয়া যায়নি"
          }</span>
          <p class="text-xl font-normal leading-10">
            <strong class="font-semibold mb-7 block">${
              content ? highlightContent : "খবর পাওয়া যায়নি"
            }</strong>
            <span class="opacity-85">${
              content ? filteredContent : "খবর পাওয়া যায়নি"
            }</span>
          </p>
      </article>
  `;
};

// Event Listener Articles Container
newsContainer.addEventListener("click", (e) => {
  const target = e.target.closest(".article");
  if (target) {
    const id = target.closest(".article").id;
    loadArticleDetails(id);
  } else return;
});

loadArticles("main");
