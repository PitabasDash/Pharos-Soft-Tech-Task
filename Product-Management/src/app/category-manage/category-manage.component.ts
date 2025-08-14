import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CategoryService } from '../services/category.service'; 
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-category-manage',
  standalone: false,
  templateUrl: './category-manage.component.html',
  styleUrls: ['./category-manage.component.css']
})
export class CategoryManageComponent implements OnInit {
  categoryForm!: FormGroup;
  keywordForm!: FormGroup;
  subCategoryForm!: FormGroup; 
  tags: string[] = [];
  selectedImages: string[] = []; // Array to store selected images
  imageSelected = false; // Flag to control the display of the image box
  // subCategories: { name: string, description: string }[] = [];
  subCategories: { _id?: string, name: string, description: string }[] = [];
  categoryStatus = false;
  showOnHomepage = false;
  editCategoryId: string | null = null;
  editIndex: number | null = null;

  constructor(private fb: FormBuilder, private categoryService: CategoryService, private route: ActivatedRoute, private router: Router){}
  onSubmit(): void {
    this.categoryForm.markAllAsTouched();
    // this.subCategoryForm.markAllAsTouched();  
  
    if (!this.categoryForm.valid) {
      console.log('Please fill all required fields');
      return;
    }
  
    const payload = {
      ...this.categoryForm.value,
      keywords:      this.tags,
      subCategories: this.subCategories,
      image:         this.selectedImages
    };
  
    if (this.editCategoryId) {
      this.categoryService.updateCategory(this.editCategoryId, payload)
        .subscribe({
          next: _ => {
            alert('Category updated!');
            this.router.navigate(['/sidebar/cat-form']);
          },
          error: _ => alert('Update failed')
        });
    } else {
      this.categoryService.saveCategory(payload)
        .subscribe({
          next: res => {
            alert('Category saved!');
            this.router.navigate(['/sidebar/cat-form'], {
              state: { newCategory: res.category }  //  Show new category at the top
            });
          },
          error: _ => alert('Save failed')
        });
    }
  }
  
  ngOnInit(): void {
    this.categoryForm = this.fb.group({
      categoryName: ['', Validators.required],
      shortDescription: ['', Validators.required],
      categoryStatus: [false],
      showOnHomepage: [false]
    });
  
    this.keywordForm = this.fb.group({
      keyword: ['']  // or add validators if needed
    });
  
    this.subCategoryForm = this.fb.group({
      subCategoryName: ['', Validators.required],
      subCategoryDescription: ['', Validators.required]
    });
  
    const categoryId = this.route.snapshot.paramMap.get('id');
  
    if (categoryId) {
      this.categoryService.getCategoryById(categoryId).subscribe(category => {
        this.categoryForm.patchValue({
          categoryName: category.categoryName || '',
          shortDescription: category.shortDescription,
          categoryStatus: category.categoryStatus,
          showOnHomepage: category.showOnHomepage
        });
        this.subCategories = category.subCategories || [];
        this.tags = category.keywords || [];
        this.selectedImages = category.image || [];
        this.editCategoryId = categoryId;
      });
    } else {
      this.editCategoryId = null;
    }
  }
  

  addSubCategory() {
    if (this.subCategoryForm.valid) {
      const { subCategoryName, subCategoryDescription } = this.subCategoryForm.value;
      this.subCategories.push({ name: subCategoryName, description: subCategoryDescription });
      this.subCategoryForm.reset();
    }
  }

  deleteSubCategory(idx: number) {
    this.subCategories.splice(idx, 1);
  }

  // editSubCategory(index: number) {
  //   const subCategory = this.subCategories[index];
  //   this.subCategoryForm.patchValue({
  //     subCategoryName: subCategory.name,
  //     subCategoryDescription: subCategory.description
  //   });
  //   this.editIndex = index; // Set which index we're editing (no deletion!)
  // }
  editSubCategory(index: number) {
  const subCategory = this.subCategories[index];
  this.subCategoryForm.patchValue({
    subCategoryName: subCategory.name,
    subCategoryDescription: subCategory.description
  });
  this.editIndex = index;
}

updateSubCategory() {
  if (this.subCategoryForm.valid && this.editIndex !== null) {
    const { subCategoryName, subCategoryDescription } = this.subCategoryForm.value;
    const existing = this.subCategories[this.editIndex];
    this.subCategories[this.editIndex] = {
      _id: existing._id, // retain the id
      name: subCategoryName,
      description: subCategoryDescription
    };
    this.subCategoryForm.reset();
    this.editIndex = null;
  }
}

//   updateSubCategory() {
//   if (this.subCategoryForm.valid && this.editIndex !== null) {
//     const { subCategoryName, subCategoryDescription } = this.subCategoryForm.value;
//     // Update existing subCategory
//     this.subCategories[this.editIndex] = {
//       name: subCategoryName,
//       description: subCategoryDescription
//     };
//     // Reset form and editIndex
//     this.subCategoryForm.reset();
//     this.editIndex = null;
//   }
// }

  // // Delete Sub-Category method
  // deleteSubCategory(index: number) {
  //   this.subCategories.splice(index, 1);
  // }

  addKeyword(): void {
    const keyword = this.keywordForm.value.keyword?.trim();
    if (keyword && !this.tags.includes(keyword)) {
      this.tags.push(keyword);
      this.keywordForm.reset(); // clear the input
    }
  }

  removeKeyword(index: number): void {
    this.tags.splice(index, 1);
  }

  // This function is triggered when the file is selected
  onImageSelect(event: Event): void {
    const fileInput = event.target as HTMLInputElement;
    if (fileInput?.files?.length) {
      const file = fileInput.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result) {
          this.selectedImages.push(reader.result as string); // Push image result to arra
          this.imageSelected = true; // Set flag to show image box
        }
      };
      reader.readAsDataURL(file); // Read the image as a base64 string
    }
  }

  // Open file dialog when "+" is clicked
  openFileDialog(): void {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.click();
    fileInput.onchange = (e) => this.onImageSelect(e);
  }
}
