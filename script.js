let allBlogs = [];
let currentCategory = "All";

// Load blogs.json and initialize
async function loadBlogs() {
  const res = await fetch("blogs.json");
  allBlogs = await res.json();
  createCategoryButtons();
  updateFilters();

  // If on blog details page
  if (document.getElementById("blog-detail")) {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const blog = allBlogs.find(b => b.id == id);
    if (blog) {
      const detail = document.getElementById("blog-detail");
      detail.innerHTML = `
        <h1>${blog.title}</h1>
        <img src="${blog.thumbnail}" alt="${blog.title}">
        <p>${blog.content}</p>
        <p><strong>Category:</strong> ${blog.category}</p>
        <p><strong>Tags:</strong> ${blog.tags.map(tag => `<span class="tag">${tag}</span>`).join(" ")}</p>
      `;

      // Clickable tags on detail page
      document.querySelectorAll(".tag").forEach(tagEl => {
        tagEl.addEventListener("click", () => alert("Tag clicked: " + tagEl.innerText));
      });
    }
  }
}

// Display blogs on listing page
function displayBlogs(blogs, searchQuery = "") {
  const blogList = document.getElementById("blog-list");
  if (!blogList) return;
  blogList.innerHTML = "";

  blogs.forEach(blog => {
    let titleHTML = blog.title;
    if (searchQuery) {
      const regex = new RegExp(`(${searchQuery})`, "gi");
      titleHTML = blog.title.replace(regex, `<span class="highlight">$1</span>`);
    }
    const div = document.createElement("div");
    div.classList.add("blog-card");
    div.innerHTML = `
      <img src="${blog.thumbnail}" alt="${blog.title}">
      <h2>${titleHTML}</h2>
      <p>${blog.description}</p>
      <p><strong>Category:</strong> ${blog.category}</p>
      <p><strong>Tags:</strong> ${blog.tags.map(tag => `<span class="tag" onclick="filterByTag('${tag}')">${tag}</span>`).join(" ")}</p>
      <button onclick="location.href='blog.html?id=${blog.id}'">Read More</button>
    `;
    blogList.appendChild(div);
  });
}

// Update filters: search + category + sort
function updateFilters() {
  const query = document.getElementById("search").value.toLowerCase();
  let filtered = allBlogs;

  // Filter by category
  if (currentCategory !== "All") {
    filtered = filtered.filter(blog => blog.category === currentCategory);
  }

  // Filter by search query
  if (query) {
    filtered = filtered.filter(blog =>
      blog.title.toLowerCase().includes(query) ||
      blog.category.toLowerCase().includes(query) ||
      blog.tags.some(tag => tag.toLowerCase().includes(query))
    );
  }

  // Sort by title
  const sortOption = document.getElementById("sort").value;
  if (sortOption === "asc") filtered.sort((a,b)=> a.title.localeCompare(b.title));
  else if (sortOption === "desc") filtered.sort((a,b)=> b.title.localeCompare(a.title));

  displayBlogs(filtered, query);
}

// Create category filter buttons
function createCategoryButtons() {
  const container = document.getElementById("category-buttons");
  const categories = ["All", ...new Set(allBlogs.map(b=>b.category))];
  container.innerHTML = "";
  categories.forEach(cat => {
    const btn = document.createElement("button");
    btn.innerText = cat;
    btn.classList.add("category-btn");
    if (cat === "All") btn.classList.add("active");
    btn.onclick = () => {
      currentCategory = cat;
      document.querySelectorAll(".category-btn").forEach(b=>b.classList.remove("active"));
      btn.classList.add("active");
      updateFilters();
    };
    container.appendChild(btn);
  });
}

// Filter blogs by clicking tag
function filterByTag(tag) {
  document.getElementById("search").value = tag;
  updateFilters();
}

// Initialize
loadBlogs();
