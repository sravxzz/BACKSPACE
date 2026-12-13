const products = [
  {
    id: 'm1',
    name: 'BACKSPACE Premium Memory Foam Mattress',
    category: 'mattresses',
    type: 'Memory Foam',
    shortDesc: 'Short product description goes here.',
    priceStr: '₹XX,XXX',
    image: 'https://images.unsplash.com/photo-1595526114101-23b5bf06a206?auto=format&fit=crop&q=80&w=800',
    sizes: ['Single', 'Double', 'Queen', 'King'],
    thickness: ['Select Thickness', '5 inch', '6 inch', '8 inch'],
    material: 'Add material',
    firmness: 'Add firmness',
    warranty: 'Add warranty'
  },
  {
    id: 'm2',
    name: 'BACKSPACE Orthopedic Care Mattress',
    category: 'mattresses',
    type: 'Orthopedic',
    shortDesc: 'Short product description goes here.',
    priceStr: '₹XX,XXX',
    image: 'https://images.unsplash.com/photo-1631679700053-14c1eb25866b?auto=format&fit=crop&q=80&w=800',
    sizes: ['Single', 'Double', 'Queen', 'King'],
    thickness: ['Select Thickness', '5 inch', '6 inch'],
    material: 'Add material',
    firmness: 'Add firmness',
    warranty: 'Add warranty'
  },
  {
    id: 'b1',
    name: 'BACKSPACE Solid Wooden Bed',
    category: 'beds',
    type: 'Wooden Beds',
    shortDesc: 'Short product description goes here.',
    priceStr: '₹XX,XXX',
    image: 'https://images.unsplash.com/photo-1505693314120-0d443867891c?auto=format&fit=crop&q=80&w=800',
    sizes: ['Single', 'Queen', 'King'],
    dimensions: 'Add dimensions',
    material: 'Add material',
    colors: ['Select Color', 'Natural', 'Walnut']
  },
  {
    id: 'b2',
    name: 'BACKSPACE Premium Storage Bed',
    category: 'beds',
    type: 'Storage Beds',
    shortDesc: 'Short product description goes here.',
    priceStr: '₹XX,XXX',
    image: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&q=80&w=800',
    sizes: ['Queen', 'King'],
    dimensions: 'Add dimensions',
    material: 'Add material',
    colors: ['Select Color', 'Grey', 'Beige']
  }
];

document.addEventListener('alpine:init', () => {
  Alpine.store('cart', {
    items: JSON.parse(localStorage.getItem('bg_cart_simple')) || [],
    
    add(product, size, thickness, color, quantity = 1) {
      const existing = this.items.find(i => i.id === product.id && i.size === size && i.thickness === thickness && i.color === color);
      if (existing) {
        existing.quantity += parseInt(quantity);
      } else {
        this.items.push({
          id: product.id,
          name: product.name,
          priceStr: product.priceStr,
          image: product.image,
          size: size,
          thickness: thickness || null,
          color: color || null,
          quantity: parseInt(quantity)
        });
      }
      this.save();
      window.showToast('Added to cart!');
    },
    
    remove(id, size, thickness, color) {
      this.items = this.items.filter(i => !(i.id === id && i.size === size && i.thickness === thickness && i.color === color));
      this.save();
    },
    
    updateQuantity(id, size, thickness, color, qty) {
      const item = this.items.find(i => i.id === id && i.size === size && i.thickness === thickness && i.color === color);
      if (item) {
        item.quantity = parseInt(qty);
        if (item.quantity <= 0) this.remove(id, size, thickness, color);
      }
      this.save();
    },
    
    get count() {
      return this.items.reduce((total, item) => total + item.quantity, 0);
    },
    
    save() {
      localStorage.setItem('bg_cart_simple', JSON.stringify(this.items));
    },
    
    clear() {
      this.items = [];
      this.save();
    }
  });
});

function getCatalogSource() {
  if (typeof window !== 'undefined' && window.BACKSPACE_CATALOGUE && window.BACKSPACE_CATALOGUE.length) {
    return window.BACKSPACE_CATALOGUE;
  }
  if (typeof window !== 'undefined' && window.ProductsAPI && Array.isArray(window.ProductsAPI.STATIC_FALLBACK_PRODUCTS) && window.ProductsAPI.STATIC_FALLBACK_PRODUCTS.length) {
    return window.ProductsAPI.STATIC_FALLBACK_PRODUCTS;
  }
  return products;
}

function normalizeCatalogProduct(p) {
  if (!p) return p;
  if (!p.priceStr && p.price) {
    p.priceStr = '₹' + Number(p.price).toLocaleString('en-IN');
  }
  if (!p.type) {
    p.type = p.subCategory || p.subcategory || p.collection || p.category;
  }
  if (!p.shortDesc) {
    p.shortDesc = p.short_desc || p.shortDescription || p.desc || p.description || '';
  }
  if (!p.image && p.images) {
    p.image = Array.isArray(p.images) ? p.images[0] : (p.images.main || '');
  }
  return p;
}

window.getProduct = (id) => {
  if (!id) return null;
  const list = getCatalogSource();
  const target = String(id).toLowerCase().trim();
  const found = list.find(p => 
    String(p.id).toLowerCase() === target || 
    (p.code && p.code.toLowerCase() === target) || 
    (p.oldCode && p.oldCode.toLowerCase() === target) ||
    (p.slug && p.slug.toLowerCase() === target)
  );
  return found ? normalizeCatalogProduct(found) : null;
};

window.getProductsByCategory = (category) => {
  const list = getCatalogSource();
  if (!category || category.toLowerCase() === 'all') {
    return list.map(normalizeCatalogProduct);
  }
  const cat = category.toLowerCase().trim();
  return list.filter(p => {
    const pCat = (p.category || '').toLowerCase();
    const pMain = (p.mainCategory || '').toLowerCase();
    if (cat === 'beds' || cat === 'bed') return pCat === 'beds' || pMain === 'beds' || (p.code && p.code.startsWith('BSP-BED'));
    if (cat === 'mattresses' || cat === 'mattress') return pCat === 'mattresses' || pMain === 'mattresses' || (p.code && p.code.startsWith('BSP-MAT'));
    if (cat === 'protectors' || cat === 'protector') return pCat === 'protectors' || pMain === 'protectors' || (p.code && p.code.startsWith('BSP-PRO'));
    if (cat === 'pillows' || cat === 'pillow') return pCat === 'pillows' || pMain === 'pillows' || (p.code && p.code.startsWith('BSP-PIL'));
    return pCat === cat || pMain === cat;
  }).map(normalizeCatalogProduct);
};

window.siteNavbar = () => {
  const defaultPillows = [
    { id: 401, code: 'BSP-PIL-001', name: 'BACKSPACE Ergonomic Memory Foam Contour Pillow' },
    { id: 402, code: 'BSP-PIL-002', name: 'BACKSPACE Cool Gel Infused Ortho Pillow' },
    { id: 403, code: 'BSP-PIL-003', name: 'BACKSPACE 100% Natural Organic Latex Pillow' },
    { id: 404, code: 'BSP-PIL-004', name: 'BACKSPACE Microfiber Cloud Sleeping Pillow (Set of 2)' },
    { id: 405, code: 'BSP-PIL-005', name: 'BACKSPACE Cervical Neck Support Pillow' },
    { id: 406, code: 'BSP-PIL-006', name: 'BACKSPACE Bamboo Fibre Comfort Pillow' }
  ];
  return {
    openDropdown: null,
    scrollY: 0,
    hamburgerOpen: false,
    searchOpen: false,
    searchQuery: new URLSearchParams(window.location.search).get('search') || '',
    get pillowsList() {
      const list = getCatalogSource();
      const found = list.filter(item =>
        (item.mainCategory === 'Pillows' || (item.category || '').toUpperCase() === 'PILLOWS' || (item.code && item.code.startsWith('BSP-PIL')))
      );
      return found.length ? found : defaultPillows;
    },
    isNavItemActive(item) {
      const path = (window.location.pathname || '').toLowerCase();
      const params = new URLSearchParams(window.location.search);
      if (path.endsWith('products.html') || path.endsWith('/products')) {
        const cat = (params.get('category') || 'mattresses').toLowerCase().trim();
        if (item === 'all') return cat === 'all';
        if (item === 'mattresses') return cat === 'mattresses' || cat === 'mattress';
        if (item === 'beds') return cat === 'beds' || cat === 'bed';
        if (item === 'protectors') return cat === 'protectors' || cat === 'protector';
        if (item === 'pillows') return cat === 'pillows' || cat === 'pillow';
        return false;
      }
      if (path.endsWith('product-detail.html') || path.endsWith('/product-detail')) {
        const prod = window.getProduct(params.get('id'));
        if (!prod) return false;
        const pCat = (prod.category || '').toLowerCase();
        const pMain = (prod.mainCategory || '').toLowerCase();
        const code = (prod.code || '').toUpperCase();
        if (item === 'beds') return pCat === 'beds' || pMain === 'beds' || code.startsWith('BSP-BED');
        if (item === 'mattresses') return pCat === 'mattresses' || pMain === 'mattresses' || code.startsWith('BSP-MAT');
        if (item === 'protectors') return pCat === 'protectors' || pMain === 'protectors' || code.startsWith('BSP-PRO');
        if (item === 'pillows') return pCat === 'pillows' || pMain === 'pillows' || code.startsWith('BSP-PIL');
        return false;
      }
      if (item === 'home' && (path === '/' || path.endsWith('index.html'))) {
        return true;
      }
      return false;
    },
    submitSearch(term) {
      const q = (term !== undefined ? term : this.searchQuery || '').trim();
      this.searchOpen = false;
      if (q) {
        window.location.href = 'products.html?category=all&search=' + encodeURIComponent(q);
      } else {
        window.location.href = 'products.html?category=all';
      }
    },
    callSupport() {
      window.location.href = 'tel:6300946652';
    },
    waSupport() {
      window.open('https://wa.me/916300946652?text=' + encodeURIComponent('Hello Backspace Go, I would like to know more about your products.'), '_blank');
    }
  };
};

window.showToast = (msg) => {
  const toast = document.createElement('div');
  toast.className = 'fixed bottom-24 right-6 bg-charcoal text-white px-6 py-3 rounded-full shadow-lg z-50 transform transition-all duration-300 translate-y-10 opacity-0';
  toast.innerText = msg;
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.classList.remove('translate-y-10', 'opacity-0');
  }, 100);
  
  setTimeout(() => {
    toast.classList.add('translate-y-10', 'opacity-0');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
};

window.buyNowWhatsApp = (productName, size, thickness, color, qty, priceStr) => {
  const phone = "916300946652";
  let text = `Hello Backspace Go,\n\nI would like to purchase the following product:\n\nProduct: ${productName}\n`;
  if(size) text += `Size: ${size}\n`;
  if(thickness && thickness !== 'Select Thickness') text += `Thickness: ${thickness}\n`;
  if(color && color !== 'Select Color') text += `Color: ${color}\n`;
  text += `Quantity: ${qty}\nPrice: ${priceStr}\nTotal: ${priceStr}\n\nPlease confirm availability and delivery details.\n\nThank you.`;
  
  const url = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
};

window.cartWhatsApp = (items) => {
  const phone = "916300946652";
  let text = `Hello Backspace Go,\n\nI would like to purchase the following products:\n\n`;
  
  items.forEach((item, index) => {
    text += `${index+1}. Product: ${item.name}\n`;
    if(item.size && item.size !== 'Select Size') text += `   Size: ${item.size}\n`;
    if(item.thickness && item.thickness !== 'Select Thickness') text += `   Thickness: ${item.thickness}\n`;
    if(item.color && item.color !== 'Select Color') text += `   Color: ${item.color}\n`;
    text += `   Quantity: ${item.quantity}\n`;
    text += `   Price: ${item.priceStr}\n\n`;
  });
  
  text += `Total: ₹XX,XXX\n\nPlease confirm availability and delivery details.\n\nThank you.`;
  
  const url = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
};
