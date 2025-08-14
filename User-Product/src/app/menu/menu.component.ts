import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MenuService } from '../services/menu.service';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.css']
})
export class MenuComponent implements OnInit {
selectedProduct: any = null;
sizes: any[] = [];
addons: any[] = [];
selectedSize: any = null;
selectedSizePrice: number = 0;
quantity: number = 1;
isModalOpen: boolean = false;
showMenuModal = false;
modalAddons: any[] = [];

categories: string[] = [];
  
menuItems: any[] = [];
filteredMenuItems: any[] = [];

selectedItem: any = null;
 
selectedCategory: string | null = null;
selectedType: string | null = null;
searchTerm: string = '';




  constructor(private menuService: MenuService) {}

  ngOnInit(): void {
    this.fetchCategories();
    this.fetchAddons();
    this.fetchMenuItems();
  }

  fetchCategories() {
    this.menuService.getDropdowns().subscribe({
      next: (data: any[]) => {
        this.categories = data.map(c => c.name);
      },
      error: err => console.error('Error fetching categories:', err)
    });
  }

  fetchAddons() {
  this.menuService.getAddons().subscribe({
    next: (data: any[]) => {
      console.log(' Raw addons from API:', data); // ADD THIS
      this.addons = data.map(addon => {
        const taxAmount = addon.price * ((addon.tax || 0) / 100);
        return {
          ...addon,
          finalPrice: Math.round(addon.price + taxAmount),
          selected: false
        };
      });
      console.log(' Processed addons:', this.addons); // ADD THIS
    },
    error: err => console.error('Error fetching addons:', err)
  });
}


  fetchMenuItems(): void {
    this.menuService.getVariants().subscribe({
      next: (data: any[]) => {
        this.menuItems = this.mapProductData(data);
        this.filteredMenuItems = this.menuItems;
      },
      error: (err) => console.error('Error fetching menu items:', err)
    });
  }

  /**  Backend-based search with current filters */
  searchMenuItems(): void {
  const payload = {
    query: this.searchTerm?.trim() || '',
    category: this.selectedCategory || '',
    type: this.selectedType || ''
  };

  this.menuService.searchMenuItems(payload).subscribe({
    next: (data: any[]) => {
      this.filteredMenuItems = this.mapProductData(data);
    },
    error: (err) => {
      console.error('Search failed:', err);
    }
  });
}


  filterMenuByCategory(category: string): void {
    this.selectedCategory = category;
    this.searchMenuItems();
    this.showMenuModal = false;
  }

  filterByType(type: string): void {
    this.selectedType = type;
    this.searchMenuItems();
  }

  clearFilter(): void {
    this.selectedCategory = null;
    this.selectedType = null;
    this.searchTerm = '';
    this.fetchMenuItems(); 
  }

  toggleMenuModal() {
    this.showMenuModal = !this.showMenuModal;
  }

openModal(item: any) {
  const hasVariants = item.hasVariants && item.variantItems?.length > 0;
  const hasAddons = item.hasAddons && Array.isArray(item.addons) && item.addons.length > 0;

  // If product has no variants AND no addons → skip modal
  if (!hasVariants && !hasAddons) {
    this.selectedProduct = item;
    this.quantity = 1;
    this.selectedSizePrice = item.sellingPrice || 0;
    this.addToCart();
    return;
  }

  console.log(' Modal opened for product:', item);
  this.selectedProduct = item;
  this.quantity = 1;
  this.isModalOpen = true;

  this.sizes = item.variantItems?.map((v: any, index: number) => ({
    label: v.name,
    price: v.price,
    index
  })) || [];

  if (hasVariants) {
    console.log(' Handling product-level addons:', item.addons);
    this.selectedSize = this.sizes[0];
    this.selectedSizePrice = this.sizes[0]?.price || 0;

    const selectedVariantItem = item.variantItems[this.sizes[0].index];
    this.loadAddonsFromVariantItem(selectedVariantItem);

  } else if (hasAddons) {
    this.selectedSize = null;
    this.selectedSizePrice = item.sellingPrice || 0;
    this.loadAddonsFromProduct(item.addons);

  } else {
    this.selectedSize = null;
    this.selectedSizePrice = item.sellingPrice || 0;
    this.modalAddons = [];
  }
}




loadAddonsFromVariantItem(variantItem: any) {
  if (!variantItem?.addons?.length) {
    this.modalAddons = [];
    return;
  }

  this.modalAddons = variantItem.addons.map((addon: any) => {
    const a = addon.addonId || {};
    const taxAmount = a.price * (a.tax / 100 || 0);
    return {
      ...a,
      selected: false,
      finalPrice: Math.round(a.price + taxAmount),
    };
  });
}

loadAddonsFromProduct(productAddons: any[]) {
  console.log(' loadAddonsFromProduct() CALLED');
  console.log(' productAddons:', productAddons);
  console.log(' global addons:', this.addons);

  if (!productAddons?.length) {
    this.modalAddons = [];
    return;
  }

  this.modalAddons = productAddons
    .map(ref => {
      const addonId = typeof ref.addonId === 'string' ? ref.addonId : ref.addonId?.addonId;

      const found = this.addons.find(a => a._id?.trim() === addonId?.trim());
      if (!found) {
        console.warn(' Addon not found for addonId:', addonId);
        return null;
      }

      const taxAmount = found.price * ((found.tax || 0) / 100);
      return {
        ...found,
        selected: false,
        finalPrice: Math.round(found.price + taxAmount),
      };
    })
    .filter(a => a);

  console.log(' modalAddons loaded:', this.modalAddons);
}






getAddonsFromIds(addonRefs: any[]): any[] {
  if (!addonRefs || !this.addons) return [];

  return addonRefs
    .map(ref => {
      const id = ref.addonId || ref; // support both Object or ID
      const found = this.addons.find(a => a._id === id);
      return found ? { ...found, selected: false } : null;
    })
    .filter(a => a);
}


  closeModal() {
    this.isModalOpen = false;
  }

  updateQty(change: number) {
    this.quantity = Math.max(1, this.quantity + change);
  }

 updateSize(price: number): void {
  this.selectedSizePrice = price;
}

 getTotalPrice(): number {
  const addonTotal = this.modalAddons
    .filter(a => a.selected)
    .reduce((sum, a) => sum + (a.finalPrice || 0), 0);

  return (this.selectedSizePrice + addonTotal) * this.quantity;
}



  addToCart() {
    alert(`Added ${this.quantity}x ${this.selectedProduct.name} to cart`);
    this.closeModal();
  }


   private mapProductData(data: any[]): any[] {
  return data.map((product: any) => {
    const hasAddons = product.hasAddons !== undefined
      ? product.hasAddons
      : (product.addons?.length > 0);  

    return {
      _id: product._id,
      name: product.productName,
      desc: product.shortDescription || '',
      price: product.sellingPrice || 0,
      img: product.productImages?.[0] || 'default.jpg',
      icon: '🍽️',
      hasVariants: product.hasVariants || false,
      hasAddons,  
      dropdowns: product.dropdown || [],
      category: product.dropdown?.[0]?.name || '',
      productType: product.productType || '',
      sizes: product.sizes || [],
      variantItems: product.variantItems || [],
      addons: product.addons || [],
    };
  });
}
  /**  DRY data formatter */
  // private mapProductData(data: any[]): any[] {
  //   return data.map((product: any) => ({
  //     _id: product._id,
  //     name: product.productName,
  //     desc: product.shortDescription || '',
  //     price: product.sellingPrice || 0,
  //     img: product.productImages?.[0] || 'default.jpg',
  //     icon: '🍽️',
  //     hasVariants: product.hasVariants || false,
  //     hasAddons: product.hasAddons || true, 
  //     dropdowns: product.dropdown || [],
  //     category: product.dropdown?.[0]?.name || '',
  //     productType: product.productType || '',
  //     sizes: product.sizes || [],
  //      variantItems: product.variantItems || [],
  //     addons: product.addons || [],
  //   }));
  // }


}
