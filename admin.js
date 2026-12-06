
// 1. SUPABASE CONNECTION

const SUPABASE_URL = "https://mspkoptqnnlvkzxbtnrq.supabase.co";
const SUPABASE_KEY = "sb_publishable_k7PDykiov8lCEtzSAFB7zA_HBwl8zO0 ";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// 2. HTML ELEMENTS

const loginSection = document.getElementById("login-section");
const dashboardSection = document.getElementById("dashboard-section");

const loginForm = document.getElementById("login-form");
const loginMessage = document.getElementById("login-message");

const logoutButton = document.getElementById("logout-button");
const addProductButton = document.getElementById("add-product-button");

const productForm = document.getElementById("product-form");
const productList = document.getElementById("admin-product-list");
const dashboardMessage = document.getElementById("dashboard-message");

let currentImageUrl = "";


// 3. SHOW DASHBOARD

function showDashboard() {
  loginSection.hidden = true;
  dashboardSection.hidden = false;
  loadAdminProducts();
}


// 4. LOGIN

loginForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  loginMessage.textContent = "Logging in...";

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email: email,
    password: password
  });

  if (error) {
    loginMessage.textContent = error.message;
    return;
  }

  loginMessage.textContent = "";
  showDashboard();
});


// 5. LOGOUT

logoutButton.addEventListener("click", async function() {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    dashboardMessage.textContent = error.message;
    return;
  }

  dashboardSection.hidden = true;
  loginSection.hidden = false;
  productForm.hidden = true;
  loginForm.reset();
  loginMessage.textContent = "You have logged out.";
});


// 6. CHECK EXISTING LOGIN

async function checkLogin() {
  const { data, error } = await supabaseClient.auth.getSession();

  if (error) {
    loginMessage.textContent = error.message;
    return;
  }

  if (data.session) {
    showDashboard();
  }
}

checkLogin();


// 7. LOAD PRODUCTS

async function loadAdminProducts() {
  productList.innerHTML = "Loading products...";

  const { data, error } = await supabaseClient
    .from("products")
    .select("*")
    .order("id");

  if (error) {
    console.error("Admin product error:", error);
    productList.textContent = "Unable to load products: " + error.message;
    return;
  }

  if (data.length === 0) {
    productList.textContent = "No products found.";
    return;
  }

  productList.innerHTML = data.map(product => `
    <article class="admin-product-card">

      ${product.image_url
        ? `<img src="${product.image_url}" alt="${escapeHTML(product.name)}">`
        : `<p>No image uploaded</p>`
      }

      <h3>${escapeHTML(product.name)}</h3>

      <p>Price: ₹${product.price}</p>

      <p>${escapeHTML(product.price_label || "")}</p>

      <p>${escapeHTML(product.description || "")}</p>

      <p>Status: ${product.is_available ? "Visible" : "Hidden"}</p>

      <button data-action="edit" data-id="${product.id}">
        Edit
      </button>

      <button data-action="toggle" data-id="${product.id}">
        ${product.is_available ? "Hide" : "Show"}
      </button>

      <button data-action="delete" data-id="${product.id}">
        Delete
      </button>

    </article>
  `).join("");

  productList.dataset.products = JSON.stringify(data);
}


// 8. PROTECT PRODUCT TEXT

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}


// 9. OPEN ADD PRODUCT FORM

addProductButton.addEventListener("click", function() {
  productForm.reset();
  currentImageUrl = "";

  document.getElementById("product-id").value = "";
  document.getElementById("form-heading").textContent = "Add New Candle";

  productForm.hidden = false;
});


// 10. CANCEL PRODUCT FORM

document.getElementById("cancel-product-button")
  .addEventListener("click", function() {

    productForm.hidden = true;
    productForm.reset();
    currentImageUrl = "";

  });


// 11. UPLOAD PRODUCT IMAGE

async function uploadProductImage(file) {

  if (!file.type.startsWith("image/")) {
    throw new Error("Please select an image file.");
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");

  const filePath = Date.now() + "-" + safeName;

  const { error } = await supabaseClient.storage
    .from("product-image")
    .upload(filePath, file);

  if (error) {
    throw error;
  }

  const { data } = supabaseClient.storage
    .from("product-image")
    .getPublicUrl(filePath);

  return data.publicUrl;
}


// 12. SAVE OR UPDATE PRODUCT

productForm.addEventListener("submit", async function(event) {
    
 event.preventDefault();

  const saveButton = document.getElementById("save-product-button");

  saveButton.disabled = true;
  saveButton.textContent = "Saving...";

  try {

    const productId = document.getElementById("product-id").value;

    const imageFile = document.getElementById("product-image").files[0];

    let imageUrl = currentImageUrl;

    if (imageFile) {
      imageUrl = await uploadProductImage(imageFile);
    } 
     
    

    const productData = {
      name: document.getElementById("product-name").value.trim(),
      price: Number(document.getElementById("product-price").value),
      price_label: document.getElementById("product-price-label").value.trim(),
      category: document.getElementById("product-category").value.trim(),
      description: document.getElementById("product-description").value.trim(),
      image_url: imageUrl
    };

    let result;

    if (productId) {

      result = await supabaseClient
        .from("products")
        .update(productData)
        .eq("id", productId);

    } else {

      result = await supabaseClient
        .from("products")
        .insert([{
          ...productData,
          is_available: true
        }]);

    }

    if (result.error) {
      throw result.error;
    }
    
    
    dashboardMessage.textContent = "Product saved successfully!";

    productForm.reset();
    productForm.hidden = true;
    currentImageUrl = "";

    await loadAdminProducts();

  } catch (error) {

    console.error("Save product error:", error);
    
    
    
    dashboardMessage.textContent = "Error: " + error.message;

  } finally {

    saveButton.disabled = false;
    saveButton.textContent = "Save Product";

  }
});


// 13. EDIT, HIDE, SHOW OR DELETE PRODUCTS

productList.addEventListener("click", async function(event) {

  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const action = button.dataset.action;
  const id = button.dataset.id;

  const products = JSON.parse(productList.dataset.products || "[]");

  const product = products.find(p => String(p.id) === String(id));

  if (!product) return;


  // EDIT PRODUCT

  if (action === "edit") {

    productForm.reset();

    document.getElementById("product-id").value = product.id;
    document.getElementById("product-name").value = product.name;
    document.getElementById("product-price").value = product.price;
    document.getElementById("product-price-label").value = product.price_label || "";
    document.getElementById("product-category").value = product.category || "";
    document.getElementById("product-description").value = product.description || "";

    currentImageUrl = product.image_url || "";

    document.getElementById("form-heading").textContent = "Edit Candle";

    productForm.hidden = false;
    productForm.scrollIntoView({ behavior: "smooth" });

    return;
  }


  // HIDE OR SHOW PRODUCT

  if (action === "toggle") {

    const { error } = await supabaseClient
      .from("products")
      .update({ is_available: !product.is_available })
      .eq("id", id);

    if (error) {
      dashboardMessage.textContent = error.message;
      return;
    }

    dashboardMessage.textContent = "Product visibility updated.";

    await loadAdminProducts();

    return;
  }


  // DELETE PRODUCT

  if (action === "delete") {

    if (!confirm("Are you sure you want to delete this product?")) {
      return;
    }

    const { error } = await supabaseClient
      .from("products")
      .delete()
      .eq("id", id);

    if (error) {
      dashboardMessage.textContent = error.message;
      return;
    }

    dashboardMessage.textContent = "Product deleted successfully.";

    await loadAdminProducts();

  }

});
