import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TaxService } from '../../services/tax.service';
import { UserAuthService } from '../../services/user-auth.service';

@Component({
  selector: 'app-tax-list',
  templateUrl: './tax-list.component.html',
  styleUrls: ['./tax-list.component.css']
})
export class TaxListComponent implements OnInit {
  taxes: any[] = [];
  taxForm!: FormGroup;
  searchTerm: string = '';
  editing = false;
  editId: string = '';
  showModal = false;
  paginatedTaxes: any[] = [];
  currentPage = 1;
  itemsPerPage = 4;

  // Permissions
  canAdd = false;
  canEdit = false;
  canDelete = false;
  canRead = false;

  constructor(
    private taxService: TaxService,
    private fb: FormBuilder,
    private authService: UserAuthService
  ) {}

  ngOnInit() {
    this.setPermissions();
    if (this.canRead) {
      this.initForm();
      this.fetchTaxes();
    }
  }

  setPermissions() {
    this.canAdd = this.authService.can('taxList', 'add');
    this.canEdit = this.authService.can('taxList', 'update');
    this.canDelete = this.authService.can('taxList', 'delete');
    this.canRead = this.authService.can('taxList', 'read');
  }

  initForm() {
    this.taxForm = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      taxRate: [0, [Validators.required, Validators.min(0)]],
      isActive: [true]
    });
  }

  fetchTaxes() {
    this.taxService.getTaxes().subscribe(data => {
      this.taxes = data;
      this.updatePagination();
    });
  }

  searchTax() {
    this.taxService.searchTaxes(this.searchTerm).subscribe(data => {
      this.taxes = data;
      this.updatePagination();
    });
  }

  resetSearch() {
    this.searchTerm = '';
    this.fetchTaxes();
  }

  openModal() {
    this.taxForm.reset({
      name: '',
      description: '',
      taxRate: 0,
      isActive: true
    });
    this.editId = '';
    this.editing = false;
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.taxForm.reset({
      name: '',
      description: '',
      taxRate: 0,
      isActive: true
    });
    this.editing = false;
    this.editId = '';
  }

  saveTax() {
    if (this.taxForm.invalid) {
      this.taxForm.markAllAsTouched();
      return;
    }

    if (this.editing) {
      if (!this.canEdit) return;
      this.taxService.updateTax(this.editId, this.taxForm.value).subscribe(() => {
        this.fetchTaxes();
        this.closeModal();
      });
    } else {
      if (!this.canAdd) return;
      this.taxService.createTax(this.taxForm.value).subscribe(() => {
        this.fetchTaxes();
        this.closeModal();
      });
    }
  }

  editTax(id: string) {
    if (!this.canEdit) return;
    this.taxService.getTaxById(id).subscribe(tax => {
      this.taxForm.patchValue(tax);
      this.editId = id;
      this.editing = true;
      this.showModal = true;
    });
  }

  deleteTax(id: string) {
    if (!this.canDelete) return;
    if (confirm('Are you sure to delete this tax?')) {
      this.taxService.deleteTax(id).subscribe(() => {
        this.fetchTaxes();
      });
    }
  }

  updatePagination(): void {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    this.paginatedTaxes = this.taxes.slice(start, end);
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
    }
  }

  nextPage() {
    if (this.currentPage < this.getTotalPages()) {
      this.currentPage++;
      this.updatePagination();
    }
  }

  hasNextPage(): boolean {
    return this.currentPage * this.itemsPerPage < this.taxes.length;
  }

  getTotalPages(): number {
    return Math.ceil(this.taxes.length / this.itemsPerPage);
  }
}
