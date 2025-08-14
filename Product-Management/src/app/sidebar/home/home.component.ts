
import { Component, OnInit } from '@angular/core';
import { DropdownService } from '../../services/dropdown.service';
import { UserAuthService } from '../../services/user-auth.service'; // << add this

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']  
})
export class HomeComponent implements OnInit {
  options: any[] = [];
  editingOption: any = null;
  newName = '';
  menu = { name: '', price: '', description: '' };
  searchTerm = '';
  newItem = { name: '', price: '', description: '' };
  currentPage = 1;
  itemsPerPage = 4;
  menuForm: { name: string; price: number | null; description: string } = {
    name: '',
    price: null,
    description: ''
  };

  editingId: string | null = null;
  isEditing = false;
  showForm = false;

  // 👇 Permission flags
  canAdd = false;
  canEdit = false;
  canDelete = false;
  canRead = false;

  constructor(
    private dropdownService: DropdownService,
    private authService: UserAuthService // << inject here
  ) {}

  ngOnInit() {
    // Permission setup
    this.canAdd = this.authService.can('menuList', 'add');      
    this.canEdit = this.authService.can('menuList', 'update');
    this.canDelete = this.authService.can('menuList', 'delete');
    this.canRead = this.authService.can('menuList', 'read');

    console.log('Permissions:', { canAdd: this.canAdd, canEdit: this.canEdit, canDelete: this.canDelete, canRead: this.canRead });

    if (this.canRead) {
      this.loadOptions();
    }
  }


  
  // Open form for new or editing
  toggleForm() {
    this.resetForm();
    this.showForm = true;
  }

  startEditById(id: string) {
    this.dropdownService.getDropdownOptionById(id).subscribe(item => {
      this.menuForm = {
        name: typeof item.name === 'object' ? item.name.name : item.name,
        price: item.price !== undefined && item.price !== null ? Number(item.price) : null,
        description: item.description
      };
      this.editingId = id;
      this.isEditing = true;
      this.showForm = true;
    });
  }
  
  
  startEdit(option: any) {
    this.menuForm = {
      name: typeof option.name === 'object' ? option.name.name : option.name,
      price: option.price,
      description: option.description
    };
    this.editingId = option._id;
    this.isEditing = true;
    this.showForm = true;
  }
  
  saveMenu() {
    const menuToSave: { name: string; description: string; price?: number } = {
      name: this.menuForm.name,
      description: this.menuForm.description
    };

    if (this.menuForm.price !== null && this.menuForm.price !== undefined) {
      menuToSave.price = Number(this.menuForm.price);
    }

    if (this.isEditing && this.editingId) {
      // Update existing dropdown option
      this.dropdownService.updateDropdownOption(this.editingId, menuToSave).subscribe(updatedItem => {
        const index = this.options.findIndex(opt => opt._id === this.editingId);
        if (index > -1) {
          this.options[index] = updatedItem;  // <-- update with full populated object from backend
        }
        this.cancelForm();
      });
    } else {
      // Add new dropdown option
      this.dropdownService.addDropdownOption(menuToSave).subscribe(newItem => {
        this.options.push(newItem);
        this.cancelForm();
      });
    }
  }
  
  
  cancelForm() {
    this.showForm = false;
    this.resetForm();
  }
  
  resetForm() {
    this.menuForm = {
      name: '',
      price: null,
      description: ''
    };
    this.editingId = null;
    this.isEditing = false;
  }
  


  
 

  // ngOnInit() {
  //   this.loadOptions();
  // }

  loadOptions() {
    this.dropdownService.getDropdownOptions().subscribe((data) => {
      this.options = data;
    });
  }
  
  deleteOption(id: string) {
    this.dropdownService.deleteDropdownOption(id).subscribe(() => this.loadOptions());
  }
  

  // startEdit(option: any) {
  //   this.editingOption = { ...option };
  //   this.newName = option.name;
  // }

  updateOption() {
    if (this.editingOption) {
      this.dropdownService
        .updateDropdownOption(this.editingOption._id, { name: this.newName })
        .subscribe(() => {
          this.editingOption = null;
          this.newName = '';
          this.loadOptions();
        });
    }
  }
  
  cancelEdit() {
    this.editingOption = null;
    this.newName = '';
  }

  
// toggleForm() {
//   this.showForm = true;
// }

// cancelForm() {
//   this.showForm = false;
//   this.newItem = { name: '', price: '', description: '' };
// }

// saveMenu() {
//   const newMenu = {
//     name: this.newItem.name,
//     price: parseFloat(this.newItem.price),  // Convert to number
//     description: this.newItem.description
//   };

//   this.dropdownService.addDropdownOption(newMenu).subscribe(() => {
//     this.loadOptions();
//     this.cancelForm();
//   });
// }

searchMenu() {
  if (this.searchTerm.trim()) {
    this.dropdownService.searchDropdownOptions(this.searchTerm).subscribe(data => {
      this.options = data;
    });
  }
}

resetSearch() {
  this.searchTerm = '';
  this.loadOptions();
}

  
  filteredOptions() {
    if (!this.searchTerm) return this.options;
    return this.options.filter(opt =>
      opt.name.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }
  
  get totalPages(): number {
    return Math.ceil(this.options.length / this.itemsPerPage);
  }
  
  paginatedOptions() {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.options.slice(start, start + this.itemsPerPage);
  }
  
  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }
  
  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
}
}