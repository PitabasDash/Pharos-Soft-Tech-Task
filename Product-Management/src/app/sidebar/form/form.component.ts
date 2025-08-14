import { Component, OnInit } from '@angular/core';
import { AddonService } from '../../services/addon.service';
import { CategoryService } from '../../services/category.service';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup } from '@angular/forms';
import { UserAuthService } from '../../services/user-auth.service'; // ✅ import auth service

@Component({
  selector: 'app-form',
  standalone: false,
  templateUrl: './form.component.html',
  styleUrls: ['./form.component.css']
})
export class FormComponent implements OnInit {
  products: any[] = [];
  categories: any[] = [];
  categoryMap: Map<string, string> = new Map();
  currentPage: number = 1;
  itemsPerPage: number = 4;
  showModal: boolean = false;
  selectedProductId: string | null = null;
  searchForm: FormGroup;

  
  canAdd = false;
  canEdit = false;
  canDelete = false;
  canRead = false;

  constructor(
    private addonService: AddonService,
    private categoryService: CategoryService,
    private router: Router,
    private fb: FormBuilder,
    private authService: UserAuthService 
  ) {
    this.searchForm = this.fb.group({
      searchProductName: ['']
    });
  }

  ngOnInit() {
    //  Set permissions
    this.canAdd = this.authService.can('formData', 'add');
    this.canEdit = this.authService.can('formData', 'update');
    this.canDelete = this.authService.can('formData', 'delete');
    this.canRead = this.authService.can('formData', 'read');

    if (this.canRead) {
      const navigation = this.router.getCurrentNavigation();
      const state = navigation?.extras?.state || (typeof window !== 'undefined' ? window.history.state : {});
      if (state?.newlyAdded) {
        this.currentPage = 1;
      }
      this.fetchCategories();
      this.fetchProducts();
    }
  }

  private fetchCategories(): void {
    this.categoryService.getAllCategories().subscribe(
      (data) => {
        this.categories = data;
        this.categoryMap = new Map(data.map((cat: any) => [cat._id, cat.categoryName]));
      },
      (error) => {
        console.error('Error fetching categories:', error);
      }
    );
  }

  private fetchProducts(): void {
    this.addonService.getVariants().subscribe(
      (data) => {
        this.products = (data || []).map(prod => ({
          ...prod,
          variants: prod.variants || [],
          productImages: prod.productImages || [],
          category: prod.category || {},
          taxRate: prod.taxRate || {}
        })).reverse();
      },
      (error) => {
        console.error('Error fetching products:', error);
      }
    );
  }

  getCategoryName(categoryId: string): string {
    return this.categoryMap.get(categoryId) || 'Unknown Category';
  }

  addNew() {
    if (this.canAdd) {
      this.router.navigate(['/productpage']);
    }
  }

  openDeleteModal(productId: string) {
    if (this.canDelete) {
      this.selectedProductId = productId;
      this.showModal = true;
    }
  }

  confirmDelete() {
    if (this.selectedProductId && this.canDelete) {
      this.products = this.products.filter(product => product._id !== this.selectedProductId);

      this.addonService.deleteVariant(this.selectedProductId).subscribe(
        () => {
          this.fetchProducts();
        },
        (error) => {
          console.error('Error deleting product:', error);
          alert('Failed to delete the product. Please try again.');
          this.fetchProducts();
        }
      );
    }
    this.showModal = false;
    this.selectedProductId = null;
  }

  cancelDelete() {
    this.showModal = false;
    this.selectedProductId = null;
  }

  editProduct(id: string): void {
    if (this.canEdit) {
      this.router.navigate(['/productpage', id]);
    }
  }

  searchByProductName(): void {
    const productName = this.searchForm.get('searchProductName')?.value;
    if (productName) {
      const criteria = { productName };
      this.addonService.searchVariants(criteria).subscribe(
        (results) => {
          this.products = (results || []).map(prod => ({
            ...prod,
            variants: prod.variants || [],
            productImages: prod.productImages || [],
            category: prod.category || {},
            taxRate: prod.taxRate || {}
          }));
          this.currentPage = 1;
        },
        (error) => {
          console.error('Error searching by product name:', error);
        }
      );
    }
  }

  resetSearch(): void {
    this.searchForm.reset();
    this.fetchProducts();
  }

  get paginatedProducts() {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    return this.products.slice(startIndex, startIndex + this.itemsPerPage);
  }

  getTotalPages(): number {
    return Math.ceil(this.products.length / this.itemsPerPage);
  }

  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage() {
    if (this.currentPage < this.getTotalPages()) {
      this.currentPage++;
    }
  }
}
