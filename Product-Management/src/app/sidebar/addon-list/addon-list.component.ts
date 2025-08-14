// import { Component, OnInit } from '@angular/core';
// import { FormBuilder, FormGroup, Validators } from '@angular/forms';
// import { CatsService } from '../../services/cats.service';

// @Component({
//   selector: 'app-addon-list',
//   standalone: false,
//   templateUrl: './addon-list.component.html',
//   styleUrls: ['./addon-list.component.css']
// })
// export class AddonListComponent implements OnInit {
//   addons: {
//     _id?: string;
//     categoryName: string;
//     description: string;
//     addons: { name: string; price: number; tax: number }[];
//   }[] = [];

//   paginatedAddons: {
//     _id?: string;
//     categoryName: string;
//     description: string;
//     addons: { name: string; price: number; tax: number }[];
//   }[] = [];

//   addonForm!: FormGroup;
//   showModal = false;
//   editing = false;
//   editingId: string | null = null;

//   currentPage = 1;
//   itemsPerPage = 5;
//   searchTerm = '';

//   // tempAddon = { name: '', price: 0, tax: 0 };
//   tempNameInvalid = false;
//   tempPriceInvalid = false;
//   tempTaxInvalid = false;
//   addedAddons: { name: string; price: number; tax: number }[] = [];
//   editingTempIndex: number | null = null;

//   constructor(private catsService: CatsService, private fb: FormBuilder) {}

//   ngOnInit(): void {
//     this.initForm();
//     this.fetchAddons();
//   }

//   initForm(): void {
//     this.addonForm = this.fb.group({
//       categoryName: ['', Validators.required],
//       description: ['', Validators.required]
//     });
//   }

//   fetchAddons(): void {
//     this.catsService.getCats().subscribe(res => {
//       this.addons = res;
//       this.currentPage = 1;
//       this.updatePagination();
//     });
//   }

//   searchAddon(): void {
//     if (this.searchTerm.trim()) {
//       this.catsService.searchCats(this.searchTerm).subscribe(res => {
//         this.addons = res;
//         this.currentPage = 1;
//         this.updatePagination();
//       });
//     }
//   }

//   resetSearch(): void {
//     this.searchTerm = '';
//     this.fetchAddons();
//   }

//   openModal(): void {
//     this.showModal = true;
//     this.editing = false;
//     this.editingId = null;
//     this.addonForm.reset();
//     this.addedAddons = [];
//     this.resetTempAddon();
//     this.editingTempIndex = null;
//     this.clearTempValidation();
//   }

//   closeModal(): void {
//     this.showModal = false;
//   }

//   resetTempAddon(): void {
//     this.tempAddon = { name: '', price: 0, tax: 0 };
//   }

//   clearTempValidation(): void {
//     this.tempNameInvalid = false;
//     this.tempPriceInvalid = false;
//     this.tempTaxInvalid = false;
//   }

//  // add _id to tempAddon
// tempAddon: { _id?: string; name: string; price: number; tax: number } = { name: '', price: 0, tax: 0 };

// // addAddon
// addAddon(): void {
//   this.clearTempValidation();

//   if (!this.tempAddon.name.trim()) this.tempNameInvalid = true;
//   if (this.tempAddon.price < 0) this.tempPriceInvalid = true;
//   if (this.tempAddon.tax < 0) this.tempTaxInvalid = true;

//   if (this.tempNameInvalid || this.tempPriceInvalid || this.tempTaxInvalid) return;

//   const addon = {
//     _id: this.tempAddon._id, // keep id if editing existing
//     name: this.tempAddon.name.trim(),
//     price: this.tempAddon.price,
//     tax: this.tempAddon.tax
//   };

//   if (this.editingTempIndex !== null) {
//     this.addedAddons[this.editingTempIndex] = addon;
//   } else {
//     this.addedAddons.push(addon);
//   }

//   this.resetTempAddon();
//   this.editingTempIndex = null;
// }

// // editAddedAddon
// editAddedAddon(index: number): void {
//   this.tempAddon = { ...this.addedAddons[index] };
//   this.editingTempIndex = index;
//   this.clearTempValidation();
// }


//   removeAddedAddon(index: number): void {
//     this.addedAddons.splice(index, 1);
//     if (this.editingTempIndex === index) {
//       this.resetTempAddon();
//       this.editingTempIndex = null;
//       this.clearTempValidation();
//     }
//   }

//   saveAddon(): void {
//   if (this.addonForm.invalid) {
//     this.addonForm.markAllAsTouched();
//     return;
//   }

//   if (this.addedAddons.length === 0) {
//     alert('Please add at least one addon entry');
//     return;
//   }

//   const addonData = {
//     categoryName: this.addonForm.value.categoryName,
//     description: this.addonForm.value.description,
//     addons: this.addedAddons
//   };

//   console.log('Saving addon:', { editing: this.editing, editingId: this.editingId, addonData });

//   if (this.editing && this.editingId) {
//     this.catsService.updateCat(this.editingId, addonData).subscribe(() => {
//       console.log('Update successful');
//       this.fetchAddons();
//       this.closeModal();
//     }, err => {
//       console.error('Update failed:', err);
//     });
//   } else {
//     this.catsService.createCat(addonData).subscribe(() => {
//       console.log('Create successful');
//       this.fetchAddons();
//       this.closeModal();
//     }, err => {
//       console.error('Create failed:', err);
//     });
//   }
// }


//  editAddon(addonId: string): void {
//   this.catsService.getCatById(addonId).subscribe(addon => {
//     if (!addon) return;

//     this.showModal = true;
//     this.editing = true;
//     this.editingId = addonId;

//     this.addonForm.patchValue({
//       categoryName: addon.categoryName,
//       description: addon.description
//     });

//     // Keep the _id for addons
//     if (Array.isArray(addon.addons) && addon.addons.length && typeof addon.addons[0] === 'object') {
//       this.addedAddons = addon.addons.map((item: any) => ({
//         _id: item._id,        // <-- include _id here!
//         name: item.name || '',
//         price: Number(item.price) || 0,
//         tax: Number(item.tax) || 0
//       }));
//     } else {
//       this.addedAddons = [];
//     }

//     this.resetTempAddon();
//     this.clearTempValidation();
//     this.editingTempIndex = null;
//   });
// }



//   deleteAddon(id: string): void {
//     if (confirm('Are you sure you want to delete this addon?')) {
//       this.catsService.deleteCat(id).subscribe(() => {
//         this.fetchAddons();
//       });
//     }
//   }

//   updatePagination(): void {
//     const start = (this.currentPage - 1) * this.itemsPerPage;
//     const end = start + this.itemsPerPage;
//     this.paginatedAddons = this.addons.slice(start, end);
//   }

//   prevPage(): void {
//     if (this.currentPage > 1) {
//       this.currentPage--;
//       this.updatePagination();
//     }
//   }

//   nextPage(): void {
//     if (this.currentPage < this.getTotalPages()) {
//       this.currentPage++;
//       this.updatePagination();
//     }
//   }

//   hasNextPage(): boolean {
//     return this.currentPage * this.itemsPerPage < this.addons.length;
//   }

//   getTotalPages(): number {
//     return Math.ceil(this.addons.length / this.itemsPerPage);
//   }
// }
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CatsService } from '../../services/cats.service';
import { UserAuthService } from '../../services/user-auth.service';

@Component({
  selector: 'app-addon-list',
  templateUrl: './addon-list.component.html',
  styleUrls: ['./addon-list.component.css']
})
export class AddonListComponent implements OnInit {
  addons: any[] = [];
  paginatedAddons: any[] = [];
  addonForm!: FormGroup;
  showModal = false;
  editing = false;
  editingId: string | null = null;

  currentPage = 1;
  itemsPerPage = 5;
  searchTerm = '';

  tempAddon: { _id?: string; name: string; price: number; tax: number } = {
    name: '',
    price: 0,
    tax: 0
  };

  tempNameInvalid = false;
  tempPriceInvalid = false;
  tempTaxInvalid = false;

  addedAddons: { _id?: string; name: string; price: number; tax: number }[] = [];
  editingTempIndex: number | null = null;

  // Permission flags
  canAdd = false;
  canEdit = false;
  canDelete = false;
  canRead = false;

  constructor(
    private catsService: CatsService,
    private fb: FormBuilder,
    private authService: UserAuthService
  ) {}

  ngOnInit(): void {
    this.canAdd = this.authService.can('addonList', 'add');
    this.canEdit = this.authService.can('addonList', 'update');
    this.canDelete = this.authService.can('addonList', 'delete');
    this.canRead = this.authService.can('addonList', 'read');

    if (this.canRead) {
      this.initForm();
      this.fetchAddons();
    }
  }

  initForm(): void {
    this.addonForm = this.fb.group({
      categoryName: ['', Validators.required],
      description: ['', Validators.required]
    });
  }

  fetchAddons(): void {
    this.catsService.getCats().subscribe(res => {
      this.addons = res;
      this.currentPage = 1;
      this.updatePagination();
    });
  }

  searchAddon(): void {
    if (this.searchTerm.trim()) {
      this.catsService.searchCats(this.searchTerm).subscribe(res => {
        this.addons = res;
        this.currentPage = 1;
        this.updatePagination();
      });
    }
  }

  resetSearch(): void {
    this.searchTerm = '';
    this.fetchAddons();
  }

  openModal(): void {
    this.showModal = true;
    this.editing = false;
    this.editingId = null;
    this.addonForm.reset();
    this.addedAddons = [];
    this.resetTempAddon();
    this.editingTempIndex = null;
    this.clearTempValidation();
  }

  closeModal(): void {
    this.showModal = false;
  }

  resetTempAddon(): void {
    this.tempAddon = { name: '', price: 0, tax: 0 };
  }

  clearTempValidation(): void {
    this.tempNameInvalid = false;
    this.tempPriceInvalid = false;
    this.tempTaxInvalid = false;
  }

  addAddon(): void {
    this.clearTempValidation();
    if (!this.tempAddon.name.trim()) this.tempNameInvalid = true;
    if (this.tempAddon.price < 0) this.tempPriceInvalid = true;
    if (this.tempAddon.tax < 0) this.tempTaxInvalid = true;
    if (this.tempNameInvalid || this.tempPriceInvalid || this.tempTaxInvalid) return;

    const addon = { ...this.tempAddon };

    if (this.editingTempIndex !== null) {
      this.addedAddons[this.editingTempIndex] = addon;
    } else {
      this.addedAddons.push(addon);
    }

    this.resetTempAddon();
    this.editingTempIndex = null;
  }

  editAddedAddon(index: number): void {
    this.tempAddon = { ...this.addedAddons[index] };
    this.editingTempIndex = index;
    this.clearTempValidation();
  }

  removeAddedAddon(index: number): void {
    this.addedAddons.splice(index, 1);
    if (this.editingTempIndex === index) {
      this.resetTempAddon();
      this.editingTempIndex = null;
    }
  }

  saveAddon(): void {
    if (this.addonForm.invalid) {
      this.addonForm.markAllAsTouched();
      return;
    }

    if (this.addedAddons.length === 0) {
      alert('Please add at least one addon entry');
      return;
    }

    const addonData = {
      categoryName: this.addonForm.value.categoryName,
      description: this.addonForm.value.description,
      addons: this.addedAddons
    };

    if (this.editing && this.editingId) {
      this.catsService.updateCat(this.editingId, addonData).subscribe(() => {
        this.fetchAddons();
        this.closeModal();
      });
    } else {
      this.catsService.createCat(addonData).subscribe(() => {
        this.fetchAddons();
        this.closeModal();
      });
    }
  }

  editAddon(addonId: string): void {
    this.catsService.getCatById(addonId).subscribe(addon => {
      if (!addon) return;
      this.showModal = true;
      this.editing = true;
      this.editingId = addonId;
      this.addonForm.patchValue({
        categoryName: addon.categoryName,
        description: addon.description
      });

      this.addedAddons = Array.isArray(addon.addons)
        ? addon.addons.map((a: any) => ({
            _id: a._id,
            name: a.name,
            price: Number(a.price),
            tax: Number(a.tax)
          }))
        : [];

      this.resetTempAddon();
      this.editingTempIndex = null;
    });
  }

  deleteAddon(id: string): void {
    if (confirm('Are you sure to delete this addon?')) {
      this.catsService.deleteCat(id).subscribe(() => {
        this.fetchAddons();
      });
    }
  }

  updatePagination(): void {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    this.paginatedAddons = this.addons.slice(start, end);
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.getTotalPages()) {
      this.currentPage++;
      this.updatePagination();
    }
  }

  hasNextPage(): boolean {
    return this.currentPage * this.itemsPerPage < this.addons.length;
  }

  getTotalPages(): number {
    return Math.ceil(this.addons.length / this.itemsPerPage);
  }
}
