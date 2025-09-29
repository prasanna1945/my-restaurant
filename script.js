import { db, auth } from './firebase.js';
import { collection, getDocs, addDoc, query, where, doc, getDoc, updateDoc } from 'https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/9.22.0/firebase-auth.js';

// ----- MENU -----
async function loadMenu(){
    const menuGrid = document.getElementById('menuGrid');
    if(!menuGrid) return;
    const snapshot = await getDocs(collection(db,'menu'));
    const dishes = [];
    snapshot.forEach(doc => dishes.push({id:doc.id,...doc.data()}));

    menuGrid.innerHTML='';
    dishes.forEach(dish=>{
        const div=document.createElement('div');
        div.className='bg-white p-4 rounded shadow';
        div.innerHTML=`
            <img src="${dish.image}" class="w-full h-40 object-cover rounded mb-2">
            <a href="dish.html?id=${dish.id}" class="text-lg font-bold text-blue-600 hover:underline">${dish.title}</a>
            <p>Price: ₹${dish.price || 'N/A'}</p>
            <p>Rating: ${dish.rating||0}⭐</p>
            <button data-id="${dish.id}" class="add-cart bg-green-500 text-white px-3 py-1 mt-2 rounded">Add to Cart</button>
        `;
        menuGrid.appendChild(div);
    });

    document.querySelectorAll('.add-cart').forEach(btn=>{
        btn.addEventListener('click', e=>{
            const user=auth.currentUser;
            if(!user){ alert('Please login first'); window.location.href='login.html'; return; }
            let cart = JSON.parse(localStorage.getItem('cart_'+user.uid)) || [];
            cart.push(e.target.dataset.id);
            localStorage.setItem('cart_'+user.uid, JSON.stringify(cart));
            alert('Added to cart!');
        });
    });
}

// ----- DISH -----
async function loadDishDetails() {
    const dishContainer = document.getElementById('dishContainer');
    const reviewsList = document.getElementById('reviewsList');
    const reviewForm = document.getElementById('reviewForm');
    if(!dishContainer) return;

    const params = new URLSearchParams(window.location.search);
    const dishId = params.get('id');
    if(!dishId){ dishContainer.innerHTML = '<p>Dish not found</p>'; return; }

    const dishDoc = await getDoc(doc(db, 'menu', dishId));
    if(!dishDoc.exists()){ dishContainer.innerHTML = '<p>Dish not found</p>'; return; }

    const dish = dishDoc.data();
    dishContainer.innerHTML = `
        <img src="${dish.image}" class="w-full h-64 object-cover rounded mb-4">
        <h2 class="text-2xl font-bold mb-2">${dish.title}</h2>
        <p class="mb-2"><strong>Price:</strong> ₹${dish.price || 'N/A'}</p>
        <p class="mb-2"><strong>Description:</strong> ${dish.description || dish.summary || 'No description available'}</p>
        <p class="mb-2"><strong>Ingredients:</strong> ${dish.ingredients ? dish.ingredients.join(', ') : 'N/A'}</p>
        <p class="mb-2"><strong>Instructions:</strong> ${dish.instructions || 'N/A'}</p>
        <p><strong>Average Rating:</strong> <span id="avgRating">${dish.rating || 0}</span>⭐</p>
    `;

    // Load existing reviews
    const reviewsSnap = await getDocs(query(collection(db,'reviews'), where('dishId','==',dishId)));
    reviewsList.innerHTML = '';
    reviewsSnap.forEach(r => {
        const data = r.data();
        const div = document.createElement('div');
        div.className = 'border-b pb-2';
        div.innerHTML = `<p><strong>${data.userEmail}</strong> (${data.rating}⭐): ${data.text}</p>`;
        reviewsList.appendChild(div);
    });

    // Handle review submission **inside onAuthStateChanged**
    onAuthStateChanged(auth, async user => {
        if(!user) return;

        // Show review form only if user has purchased the dish
        const ordersSnap = await getDocs(query(collection(db,'orders'), where('userId','==',user.uid)));
        let ordered = false;
        ordersSnap.forEach(o => {
            if(o.data().items.includes(dishId)) ordered = true;
        });
        if(ordered) reviewForm.classList.remove('hidden');

        document.getElementById('submitReviewBtn')?.addEventListener('click', async () => {
            const rating = parseInt(document.getElementById('ratingInput').value);
            const text = document.getElementById('reviewText').value;
            if(!rating || !text){ alert('Fill both rating & review'); return; }

            // Add review
            await addDoc(collection(db,'reviews'), {
                dishId,
                userId: user.uid,
                userEmail: user.email,
                rating,
                text,
                timestamp: Date.now()
            });

            // Recalculate average rating
            const updatedReviews = await getDocs(query(collection(db,'reviews'), where('dishId','==',dishId)));
            let total = 0, count = 0;
            updatedReviews.forEach(r => { total += r.data().rating; count++; });
            const avgRating = count > 0 ? (total / count).toFixed(1) : 0;

            // Update menu document
            await updateDoc(doc(db,'menu',dishId), { rating: parseFloat(avgRating) });

            // Update UI without reload
            document.getElementById('avgRating').textContent = avgRating;

            alert('Review submitted! Average rating updated!');
            window.location.reload(); // optional: reload reviews
        });
    });
}
// ----- CART -----
function loadCart(){
    const cartList = document.getElementById('cartList');
    if(!cartList) return;

    onAuthStateChanged(auth, user => {
        if(!user){ alert('Login first'); window.location.href='login.html'; return; }

        let cart = JSON.parse(localStorage.getItem('cart_' + user.uid)) || [];
        cartList.innerHTML = '';

        if(cart.length === 0){ 
            cartList.innerHTML = '<p>No items in cart</p>'; 
            return; 
        }

        cart.forEach(async id => {
            const dishDoc = await getDoc(doc(db,'menu',id));
            if(dishDoc.exists()){
                const dish = dishDoc.data();
                const div = document.createElement('div');
                div.className = 'border-b pb-2 flex items-center gap-4';
                div.innerHTML = `
                    <img src="${dish.image}" class="w-20 h-20 object-cover rounded">
                    <div>
                        <p class="font-bold">${dish.title}</p>
                        <p>₹${dish.price || 'N/A'}</p>
                    </div>
                `;
                cartList.appendChild(div);
            }
        });

        document.getElementById('checkoutBtn')?.addEventListener('click', async () => {
            if(cart.length === 0){ alert('Cart empty'); return; }
            await addDoc(collection(db,'orders'), {userId:user.uid, items:cart, status:'Pending', timestamp:Date.now()});
            localStorage.setItem('cart_'+user.uid, JSON.stringify([]));
            alert('Order placed!');
            window.location.href='orders.html';
        });
    });
}

// ----- ORDERS -----
function loadOrders(){
    const ordersList = document.getElementById('ordersList');
    if(!ordersList) return;

    onAuthStateChanged(auth, async user => {
        if(!user){ alert('Login first'); window.location.href='login.html'; return; }

        const userDoc = await getDoc(doc(db,'users',user.uid));
        const role = userDoc.exists() ? userDoc.data().role : 'customer';

        const ordersSnap = await getDocs(query(
            collection(db,'orders'), 
            role==='admin' ? undefined : where('userId','==',user.uid)
        ));
        ordersList.innerHTML = '';

        for(const docSnap of ordersSnap.docs){
            const data = docSnap.data();
            const itemDetails = [];

            for(const dishId of data.items){
                const dishDoc = await getDoc(doc(db,'menu',dishId));
                if(dishDoc.exists()){
                    const dish = dishDoc.data();
                    itemDetails.push(`
                        <div class="flex items-center gap-4 mb-2">
                            <img src="${dish.image}" class="w-16 h-16 object-cover rounded">
                            <div>
                                <p>${dish.title}</p>
                                <p>₹${dish.price || 'N/A'}</p>
                            </div>
                        </div>
                    `);
                }
            }

            const div = document.createElement('div');
            div.className = 'border-b pb-2';
            div.innerHTML = `
                <p><strong>Order ID:</strong> ${docSnap.id}</p>
                <p><strong>Status:</strong> ${data.status}</p>
                <div><strong>Items:</strong>${itemDetails.join('')}</div>
            `;

            if(role==='admin' && data.status!=='Delivered'){
                const btn = document.createElement('button');
                btn.textContent = 'Mark Delivered';
                btn.className = 'bg-green-500 text-white px-2 py-1 rounded mt-2';
                btn.addEventListener('click', async ()=>{
                    await updateDoc(doc(db,'orders',docSnap.id), {status:'Delivered'});
                    alert('Order marked as Delivered');
                    loadOrders();
                });
                div.appendChild(btn);
            }

            ordersList.appendChild(div);
        }
    });
}

// ----- INIT -----
// Wrap loadMenu inside onAuthStateChanged to ensure auth.currentUser is ready
onAuthStateChanged(auth, user => {
    loadMenu(); 
});
loadDishDetails();
loadCart();
loadOrders();
