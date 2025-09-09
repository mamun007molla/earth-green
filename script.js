 // Global variables
        let categories = [];
        let plants = [];
        let cart = [];
        let activeCategory = 'all';

        // DOM elements
        const categoriesList = document.getElementById('categories-list');
        const plantsGrid = document.getElementById('plants-grid');
        const loadingCategories = document.getElementById('loading-categories');
        const loadingPlants = document.getElementById('loading-plants');
        const cartBtn = document.getElementById('cart-btn');
        const cartDropdown = document.getElementById('cart-dropdown');
        const cartCount = document.getElementById('cart-count');
        const cartItems = document.getElementById('cart-items');
        const cartTotal = document.getElementById('cart-total');

        // API URLs
        const API_BASE = 'https://openapi.programming-hero.com/api';

        // Initialize the application
        document.addEventListener('DOMContentLoaded', function() {
            loadCategories();
            loadAllPlants();
            setupEventListeners();
        });

        function setupEventListeners() {
            

            // Tree form submission
            document.getElementById('tree-form').addEventListener('submit', function(e) {
                e.preventDefault();
                alert('Thank you for your commitment to plant trees! We will contact you soon.');
                this.reset();
            });
        }
// Load categories from API
        async function loadCategories() {
            try {
                const response = await fetch(`${API_BASE}/categories`);
                const data = await response.json();
                categories = data.categories || [];
                displayCategories();
            } catch (error) {
                console.error('Error loading categories:', error);
                categoriesList.innerHTML = '<p class="text-red-500">Failed to load categories</p>';
            } finally {
                loadingCategories.style.display = 'none';
            }
        }

        // Display categories
        function displayCategories() {
            categoriesList.innerHTML = `
                <button onclick="loadAllPlants()" class="category-btn w-full text-left px-4 py-2 rounded-lg mb-2 transition ${activeCategory === 'all' ? 'bg-green-600 text-white' : 'bg-gray-100 hover:bg-gray-200'}">
                    All Plants
                </button>
            `;
            
            categories.forEach(category => {
                const button = document.createElement('button');
                button.className = `category-btn w-full text-left px-4 py-2 rounded-lg mb-2 transition ${activeCategory === category.id ? 'bg-green-600 text-white' : 'bg-gray-100 hover:bg-gray-200'}`;
                button.innerHTML = category.category_name;
                button.onclick = () => loadPlantsByCategory(category.id);
                categoriesList.appendChild(button);
            });
        }
 // Load all plants
        async function loadAllPlants() {
            showPlantsLoading();
            activeCategory = 'all';
            updateActiveButton();
            
            try {
                const response = await fetch(`${API_BASE}/plants`);
                const data = await response.json();
                plants = data.plants || [];
                displayPlants(plants);
            } catch (error) {
                console.error('Error loading plants:', error);
                plantsGrid.innerHTML = '<p class="col-span-full text-center text-red-500">Failed to load plants</p>';
            } finally {
                hidePlantsLoading();
            }
        }
 // Load plants by category
        async function loadPlantsByCategory(categoryId) {
            showPlantsLoading();
            activeCategory = categoryId;
            updateActiveButton();
            
            try {
                const response = await fetch(`${API_BASE}/category/${categoryId}`);
                const data = await response.json();
                plants = data.plants || [];
                displayPlants(plants);
            } catch (error) {
                console.error('Error loading plants by category:', error);
                plantsGrid.innerHTML = '<p class="col-span-full text-center text-red-500">Failed to load plants</p>';
            } finally {
                hidePlantsLoading();
            }
        }

        // Update active category button
        function updateActiveButton() {
            const buttons = document.querySelectorAll('.category-btn');
            buttons.forEach(btn => {
                if (btn && btn.className) {
                    btn.className = btn.className.replace('bg-green-600 text-white', 'bg-gray-100 hover:bg-gray-200');
                }
            });
            
            if (activeCategory === 'all' && buttons[0] && buttons[0].className) {
                buttons[0].className = buttons[0].className.replace('bg-gray-100 hover:bg-gray-200', 'bg-green-600 text-white');
            } else {
                const activeBtn = Array.from(buttons).find(btn => btn && btn.onclick && btn.onclick.toString().includes(activeCategory));
                if (activeBtn && activeBtn.className) {
                    activeBtn.className = activeBtn.className.replace('bg-gray-100 hover:bg-gray-200', 'bg-green-600 text-white');
                }
            }
        }

        // Display plants in grid
        function displayPlants(plantsData) {
            if (!plantsData || plantsData.length === 0) {
                plantsGrid.innerHTML = '<p class="col-span-full text-center text-gray-500">No plants found in this category</p>';
                return;
            }

            plantsGrid.innerHTML = plantsData.map(plant => `
                <div class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition">
                    <img src="${plant.image || 'https://via.placeholder.com/300x200/10b981/ffffff?text=Plant'}" alt="${plant.name}" class="w-full h-48 object-cover">
                    <div class="p-6">
                        <h3 class="font-bold text-lg mb-2 cursor-pointer text-green-800 hover:text-green-600" onclick="showPlantDetail(${plant.id})">${plant.name}</h3>
                        <p class="text-gray-600 text-sm mb-3">${plant.description ? (plant.description.length > 100 ? plant.description.substring(0, 100) + '...' : plant.description) : 'Beautiful plant perfect for your garden'}</p>
                        <div class="flex justify-between items-center mb-4">
                            <span class="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">${plant.category || 'Plant'}</span>
                            <span class="font-bold text-green-600 text-lg">$${plant.price || Math.floor(Math.random() * 50) + 10}</span>
                        </div>
                        <button onclick="addToCart(${plant.id})" class="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition">
                            Add to Cart
                        </button>
                    </div>
                </div>
            `).join('');
        }

        // Show plant detail modal
        async function showPlantDetail(plantId) {
            try {
                const response = await fetch(`${API_BASE}/plant/${plantId}`);
                const data = await response.json();
                const plant = data.plants;

                document.getElementById('modal-content').innerHTML = `
                    <div class="text-center">
                        <img src="${plant.image || 'https://via.placeholder.com/400x300/10b981/ffffff?text=Plant'}" alt="${plant.name}" class="w-full max-w-md mx-auto rounded-lg mb-4">
                        <h2 class="text-2xl font-bold text-green-800 mb-4">${plant.name}</h2>
                        <p class="text-gray-700 mb-4">${plant.description || 'This is a wonderful plant that will add beauty to your space.'}</p>
                        <div class="grid grid-cols-2 gap-4 text-left mb-4">
                            <div><strong>Category:</strong> ${plant.category || 'General'}</div>
                            <div><strong>Price:</strong> $${plant.price || Math.floor(Math.random() * 50) + 10}</div>
                            <div><strong>Care Level:</strong> ${plant.care_level || 'Easy'}</div>
                            <div><strong>Sunlight:</strong> ${plant.sunlight || 'Partial Sun'}</div>
                        </div>
                        <button onclick="addToCart(${plant.id})" class="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition">
                            Add to Cart
                        </button>
                    </div>
                `;
                document.getElementById('plant-modal').style.display = 'block';
            } catch (error) {
                console.error('Error loading plant details:', error);
            }
        }

        // Close plant modal
        function closePlantModal() {
            document.getElementById('plant-modal').style.display = 'none';
        }

        // Add item to cart
        function addToCart(plantId) {
            const plant = plants.find(p => p.id == plantId);
            if (!plant) return;

            const price = plant.price || Math.floor(Math.random() * 50) + 10;
            const existingItem = cart.find(item => item.id == plantId);

            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({
                    id: plant.id,
                    name: plant.name,
                    price: price,
                    quantity: 1
                });
            }

            updateCartDisplay();
            closePlantModal();
        }

        // Remove item from cart
        function removeFromCart(plantId) {
            cart = cart.filter(item => item.id != plantId);
            updateCartDisplay();
        }

        // Update cart display
        function updateCartDisplay() {
            cartCount.textContent = cart.reduce((total, item) => total + item.quantity, 0);
            
            if (cart.length === 0) {
                cartItems.innerHTML = '<p class="text-gray-500">Your cart is empty</p>';
                cartTotal.textContent = '0';
                return;
            }

            cartItems.innerHTML = cart.map(item => `
                <div class="cart-item">
                    <div>
                        <div class="font-semibold">${item.name}</div>
                        <div class="text-sm text-gray-600">$${item.price} x ${item.quantity}</div>
                    </div>
                    <button onclick="removeFromCart(${item.id})" class="text-red-500 hover:text-red-700">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `).join('');

            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            cartTotal.textContent = total.toFixed(2);
        }

        // Show/hide loading states
        function showPlantsLoading() {
            loadingPlants.style.display = 'block';
            plantsGrid.innerHTML = '';
        }

        function hidePlantsLoading() {
            loadingPlants.style.display = 'none';
        }

        // Close modal when clicking outside
        window.onclick = function(event) {
            const modal = document.getElementById('plant-modal');
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        }
