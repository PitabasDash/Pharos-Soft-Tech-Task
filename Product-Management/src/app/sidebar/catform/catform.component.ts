import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CategoryService } from '../../services/category.service';
import { UserAuthService } from '../../services/user-auth.service'; // ✅ Permission service
import { CommonModule, NgClass, NgFor } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-catform',
  standalone: true,
  imports: [CommonModule, FormsModule, NgFor, NgClass],
  templateUrl: './catform.component.html',
  styleUrls: ['./catform.component.css'],
})
export class CATFormComponent implements OnInit {
  categories: any[] = [];
  paginatedCategories: any[] = [];
  currentPage = 1;
  itemsPerPage = 4;
  searchTerm = '';
  showModal = false;
  categoryToDeleteId: string | null = null;
  private newCategory: any = null;

  // ✅ Permissions based on "categoryForm"
  canAdd = false;
  canEdit = false;
  canDelete = false;
  canRead = false;

  constructor(
    private categoryService: CategoryService,
    private router: Router,
    private authService: UserAuthService
  ) {
    const nav = this.router.getCurrentNavigation();
    const created = nav?.extras?.state?.['newCategory'];
    if (created) {
      this.newCategory = created;
    }
  }

  ngOnInit(): void {
    // ✅ Check permission using 'categoryForm' key
    this.canAdd = this.authService.can('categoryForm', 'add');
    this.canEdit = this.authService.can('categoryForm', 'update');
    this.canDelete = this.authService.can('categoryForm', 'delete');
    this.canRead = this.authService.can('categoryForm', 'read');

    if (this.canRead) {
      this.loadCategories();
    }
  }

  private loadCategories(): void {
    this.categoryService.getAllCategories().subscribe(data => {
      if (this.newCategory) {
        data = data.filter(c => c._id !== this.newCategory._id);
        this.categories = [this.newCategory, ...data];
        this.newCategory = null;
      } else {
        this.categories = data;
      }
      this.currentPage = 1;
      this.updatePagination();
    });
  }

  getSubCategoryNames(subs: any[]): string {
    return (subs || []).map(s => s.name).join(', ');
  }

  searchCategory() {
    if (!this.searchTerm.trim()) {
      this.resetSearch();
      return;
    }
    this.categoryService.searchCategory({ categoryName: this.searchTerm })
      .subscribe(results => {
        this.categories = results;
        this.currentPage = 1;
        this.updatePagination();
      });
  }

  resetSearch() {
    this.searchTerm = '';
    this.loadCategories();
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePagination();
    }
  }

  private updatePagination() {
    this.paginatedCategories = this.categories.slice(
      (this.currentPage - 1) * this.itemsPerPage,
      this.currentPage * this.itemsPerPage
    );
  }

  get totalPages(): number {
    return Math.ceil(this.categories.length / this.itemsPerPage);
  }

  navigateToCategoryManage(id?: string) {
    if (id) {
      this.router.navigate(['/category-manage', id]);
    } else {
      this.router.navigate(['/category-manage']);
    }
  }

  openDeleteModal(id: string) {
    this.categoryToDeleteId = id;
    this.showModal = true;
  }

  closeDeleteModal() {
    this.showModal = false;
    this.categoryToDeleteId = null;
  }

  confirmDelete() {
    if (!this.categoryToDeleteId) return;
    this.categoryService.deleteCategory(this.categoryToDeleteId)
      .subscribe(() => {
        this.closeDeleteModal();
        this.loadCategories();
      });
  }
}
