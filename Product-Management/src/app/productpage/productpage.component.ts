import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';
import { NgIf, NgFor, CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Validators } from '@angular/forms';
import { AddonService } from '../services/addon.service';
import { ActivatedRoute } from '@angular/router';
import { Router } from '@angular/router';
import { CategoryService } from '../services/category.service';
import { DropdownService } from '../services/dropdown.service';
import { TaxService } from '../services/tax.service';
import { AddonManagementService } from '../services/addon-management.service';
import { CatsService } from '../services/cats.service';

@Component({
  selector: 'app-productpage',
  imports: [FormsModule, ReactiveFormsModule,  NgFor,NgIf,CommonModule],
  templateUrl: './productpage.component.html',
  styleUrls: ['./productpage.component.css'],
  standalone: true,
})
export class ProductpageComponent implements OnInit {
  
  productForm: FormGroup; // Reactive form group
  selectedKeywords: string[] = []; // Stores added keywords
  options: any[] = [];
 // Dropdown options
 selectedOptions: any[] = []; // Make sure this is an array of objects
 // Stores selected options
  categories: any[] = [];  // or better, define a proper interface
  subCategories: any[] = [];// Fills when category changes
  categoryMap: { [key: string]: any[] } = {};
  selectedCategory: any;
  isActive: boolean = false;
  allowScheduling: boolean = false; // Toggle for scheduling
  isInventoryMoved: boolean = false; // Tracks the position of the inventory section
  hours: number[] = [1, 2, 3, 4, 5, 6, 12, 24]; // Options for minimum duration
  days: number[] = [1, 2, 3, 7, 14, 30]; // Options for maximum duration
  slotGaps: number[] = [0.5,1, 2, 3, 4, 6,7,8,9,10,11,12]; 
  selectedSlotGaps: string[] = []; 
  hasVariants: boolean = false;
  isUploadSectionMoved: boolean = false; 
  hasAddons: boolean = false; 
  imagePreviews: string[] = [];
  selectedFiles: File[] = [];
  selectedImageIndex: number | null = null;
  customTypeName: string = '';
  showInputAndButton: boolean = false; // Controls visibility of inputs and "Add Variant" button
  isDeleteModalOpen = false;
  customTypeToDelete: { name: string, checked: boolean } | null = null; // The calculated values
  sellingPriceCalculated: number = 0;
  commissionCalculated: number = 0;
  taxCalculated: number = 0;
  packagingChargeCalculated: number = 0;
  customerPriceCalculated: number = 0;
  variants: any[] = [];
  customTypes: any[] = [];
  PriceCalculated: number = 0;
  comCalculated: number = 0;
  Customercalculated: number = 0;
  taxCalculation: number = 0;
  isSizeChecked = false;
  isBaseChecked = false;
  isQuantityChecked = false;
  isPreparationChecked = false;
  showCustomTypeInputs: boolean = false; // Initialize with a default value
  taxRates: any[] = [];
  selectedAddons: { 
    categoryName: string;
    name: string;
    price: number;
    tax: number;
    selected: boolean;
  }[] = [];
  searchTerm: string = ''; 
  addons: any[] = []; // ✅ Keep Addons Separate from Variants
  addonsList: any[] = [];
  showNewModal: boolean = false;
  newAddonForm: FormGroup;
  variant = { name: '' };
  categoryList: any[] = [];           // Stores all categories from API
  // subCategories: any[] = [];          // Sub-categories based on selected category
  addonForm!: FormGroup;
 allAddons: any[] = [];          // Complete list of all addons
 filteredAddons: any[] = [];  
 selectedAddon: any = null;     // Store selected addon object for addonForm
  selectedNewAddon: any = null;   // Filtered addons based on search


  constructor(
    private fb: FormBuilder,
    private addonService: AddonService,
    private route: ActivatedRoute,
    private router: Router,
    private categoryService: CategoryService,
    private dropdownService: DropdownService,
    private taxService: TaxService,
    private addonManagementService: AddonManagementService,
    private catsService: CatsService
  ) {
  
    this.productForm = this.fb.group({
      _id: [''],  // Explicitly include _id as a form control
      category: ['', Validators.required],
      subCategories: ['', Validators.required],  // Single sub-category
      dropdownSelection: [''], // For the current dropdown selection
      keywordSelection: [''],
      dropdown: [[]], // To store the array of selected options // Missing dropdown control
      keyword: [[]], // Missing keyword control
      slotHoursGap: new FormControl('', Validators.required), // Existing control 
      sellingPrice: new FormControl('', [Validators.required, Validators.pattern('^[0-9]*\\.?[0-9]+$')]),
      packagingCharge: new FormControl('', [Validators.required, Validators.pattern('^[0-9]*\\.?[0-9]+$')]),
      productName: new FormControl('', Validators.required, ),
      shortDescription: new FormControl('', Validators.required),
      taxRate: new FormControl('', Validators.required), 
      sku: new FormControl('', Validators.required),
      minDuration: new FormControl('', Validators.required),
      maxDuration: new FormControl('', Validators.required),
      commission: [0],
      stock: [0],
      barcode: [''],
      productType: [''],
      productWeight: [''],
      productMRP: [''],
      actualCost: [''],
      allowOrdering: [false],
      productImages: [],
      hasVariants: [false],
      hasAddons: [false],
      allowScheduling: [false],
      isActive: [false],
      customTypes: this.fb.array([]),
      
      // variantsBy: this.fb.group({
      //   size: [false],
      //   base: [false],
      //   quantity: [false],
      //   preparation: [false],
      // }),

      
      
    });
    
    
    // Initialize modal form
this.addonForm = this.fb.group({
  categoryName: ['', Validators.required],  // Changed from `category` to `categoryName`
  addon: ['', Validators.required],
  price: ['', [Validators.required, Validators.pattern(/^\d+(\.\d{1,2})?$/)]]
});

this.newAddonForm = this.fb.group({
  categoryName: ['', Validators.required],  // Changed from `category` to `categoryName`
  addon: ['', Validators.required],
  price: ['', [Validators.required, Validators.min(0)]]
});

    this.productForm.valueChanges.subscribe(val => {
      const sellingPrice = parseFloat(val.sellingPrice) || 0;
      const packagingCharge = parseFloat(val.packagingCharge) || 0;
    
      // 🔍 Get full tax object from taxRates using ID
      const selectedTax = this.taxRates.find(t => t._id === val.taxRate);
      const taxRate = selectedTax?.taxRate || 0;
    
      console.log("Selected Tax ID:", val.taxRate);
      console.log("Matched Tax Object:", selectedTax);
      console.log("Tax Rate (%):", taxRate);
    
      // 💰 Commission is 12% of selling price
      this.sellingPriceCalculated = sellingPrice;
      this.commissionCalculated = parseFloat((sellingPrice * 0.12).toFixed(2));
    
      // 🧾 Tax is applied ONLY on the sellingPrice
      this.taxCalculated = parseFloat((sellingPrice * (taxRate / 100)).toFixed(2));
    
      this.packagingChargeCalculated = packagingCharge;
    
      // 🧮 Final Customer Price
      this.customerPriceCalculated = parseFloat((
        sellingPrice +
        this.commissionCalculated +
        this.taxCalculated +
        packagingCharge
      ).toFixed(2));
    
      console.log("Selling Price:", sellingPrice);
      console.log("Commission (12%):", this.commissionCalculated);
      console.log("Tax Calculated:", this.taxCalculated);
      console.log("Packaging Charge:", packagingCharge);
      console.log("Final Customer Price:", this.customerPriceCalculated);
    
      this.taxCalculation = taxRate;
    
      // ♻️ Recalculate for variants
      this.variants.forEach((variant) => {
        this.calculateValuesForVariant(variant);
      });
    });
  }    
  
  removeAddon(addonToRemove: any) {
    this.selectedAddons = this.selectedAddons.filter(addon => addon !== addonToRemove);
  }
  
  
  newVariant: any = {};

  

  // Reset all selections and input values for a new variant
  resetSelections(): void {
    this.isSizeChecked = false;
    this.isBaseChecked = false;
    this.isQuantityChecked = false;
    this.isPreparationChecked = false;
    this.customTypes.forEach(customType => (customType.checked = false));
    this.newVariant = {};
  }
  
  
  checkInputState(): void {
    this.showInputAndButton =
      this.isSizeChecked ||
      this.isBaseChecked ||
      this.isQuantityChecked ||
      this.isPreparationChecked ||
      this.customTypes.some((customType) => customType.checked);
      this.customTypes.map((ct) => ({ name: ct.name, checked: ct.checked }));
  }
  

  size: string = '';
  base: string = '';
  quantity: string = '';
  preparation: string = '';


  updateInputState(): void {
    // Default fields visibility based on checkbox states
    this.showInputAndButton =
      this.isSizeChecked ||
      this.isBaseChecked ||
      this.isQuantityChecked ||
      this.isPreparationChecked;
      this.customTypes.map((ct) => ({ name: ct.name, checked: ct.checked }));
  }
 // Default Variant - Always shown as the first item
defaultVariant: any = {
  sku: '',
  stock: '',
  price: '',
};




addVariant(): void {
  const packagingCharge = parseFloat(this.productForm.get('packagingCharge')?.value) || 0;

  const variant: any = {
    name: this.productForm.get('variantName')?.value || '',
    properties: {},  // Store dynamic properties like size, base, etc.
    customTypes: {}, // Store custom types as an object
    price: 0,
    customerPrice: 0,
    taxCalculated: 0,
    commissionCalculated: 0,
    packagingChargeCalculated: packagingCharge,
    dietaryPreference: 'None',
    sku: '',
    stock: '',
    mrp: '',
  };

  // Default variant properties (checkbox-driven)
  if (this.isSizeChecked) {
    variant.properties.size = this.size || '';
  }
  if (this.isBaseChecked) {
    variant.properties.base = this.base || '';
  }
  if (this.isQuantityChecked) {
    variant.properties.quantity = this.quantity || '';
  }
  if (this.isPreparationChecked) {
    variant.properties.preparation = this.preparation || '';
  }
  this.customTypes.forEach((customType) => {
    if (customType.checked) {
      variant.customTypes[customType.name] = {
        inputType: customType.inputValue || ''
      };
    }
  });
  // //  Store custom types in variant.customTypes
  // this.customTypes.forEach((customType) => {
  // if(coustomType.checked){
  //   variant.customTypes[customType.name] = {
  //     inputType: customType.inputValue || '',
  //     // checked: customType.checked || false
  //   };
  // };
  // });
  
  // Duplicate check: same default props and customTypes
  const isDuplicate = this.variants.some((existingVariant) => {
    const propsMatch = Object.entries(variant.properties).every(
      ([key, val]) => existingVariant.properties?.[key] === val
    );
    const customMatch = Object.keys(variant.customTypes).every(
      (key) => existingVariant.customTypes?.[key]?.inputType === variant.customTypes[key].inputType
    );
    return propsMatch && customMatch;
  });

  if (!isDuplicate) {
    this.variants.push(variant);
    this.calculateValuesForVariant(variant); // If needed
    console.log(" Variant added:", variant);
  } else {
    alert('This variant already exists in the list.');
  }

  // 🔄 Reset form fields
  this.size = '';
  this.base = '';
  this.quantity = '';
  this.preparation = '';
  this.customTypes.forEach(ct => ct.inputValue = '');
}


// Remove a variant from the list
removeVariant(index: number): void {
  this.variants.splice(index, 1); // Remove the variant at the specified index
}

  
  // Open delete confirmation modal
  openDeleteModal(customType: { name: string, checked: boolean }): void {
    this.isDeleteModalOpen = true;
    this.customTypeToDelete = customType;
  }

  // Close the delete confirmation modal
  closeDeleteModal(): void {
    this.isDeleteModalOpen = false;
    this.customTypeToDelete = null;
  }

  // Confirm delete action
  confirmDelete(): void {
    if (this.customTypeToDelete) {
      this.customTypes = this.customTypes.filter(type => type !== this.customTypeToDelete);
    }
    this.closeDeleteModal();
  }

  showConfirmationModal: boolean = false; // Controls the visibility of the modal
variantToRemoveIndex: number | null = null; // Tracks the variant to be removed


// Confirm the removal
confirmRemove(): void {
  if (this.variantToRemoveIndex !== null) {
    this.variants.splice(this.variantToRemoveIndex, 1); // Remove the selected variant
    this.closeDeleteModal(); // Close the modal
  }
}


showVariantRemoveModal: boolean = false; // Controls the visibility of the variant remove modal


// Open the confirmation modal for variant removal
openVariantRemoveModal(index: number): void {
  this.showVariantRemoveModal = true;
  this.variantToRemoveIndex = index; // Store the index of the variant to be deleted
}

// Close the confirmation modal
closeVariantRemoveModal(): void {
  this.showVariantRemoveModal = false;
  this.variantToRemoveIndex = null; // Reset the index
}

// Confirm the removal of the variant
confirmVariantRemove(): void {
  if (this.variantToRemoveIndex !== null) {
    this.variants.splice(this.variantToRemoveIndex, 1); // Remove the selected variant
    this.closeVariantRemoveModal(); // Close the modal
  }
}
 
 
  onAddCustomType(): void {
    const trimmedName = this.customTypeName.trim();
  
    if (trimmedName === '') {
      alert('Custom name cannot be empty.');
      return;
    }
  
    const isDuplicate = this.customTypes.some(
      (type) => type.name.toLowerCase() === trimmedName.toLowerCase()
    );
  
    if (!isDuplicate) {
      this.customTypes.push({ name: trimmedName, checked: false, inputValue: '' });
      this.customTypeName = ''; // Clear input field
    } else {
      alert('Custom name already exists.');
    }
  }
  

  // Method to remove a custom type
  removeCustomType(customType: { name: string, checked: boolean }): void {
    this.customTypes = this.customTypes.filter(type => type !== customType);
  }


  // Modal Variables
  showModal: boolean = false; // Tracks modal visibility
  // addonForm: FormGroup; // Reactive form for modal

  // ngOnInit(): void {
  //   this.loadCategories();
  
  //   //  Load dropdown options from backend
  //   this.dropdownService.getDropdownOptions().subscribe((res: any[]) => {
  //     this.options = res.map(item => item.name); // Assuming { name: string } shape
  //   });
  
  //   const navigation = this.router.getCurrentNavigation();
  //   const stateProduct = navigation?.extras?.state?.['product'];
  //   const isBrowser = typeof window !== 'undefined';
  //   const product = stateProduct || (isBrowser ? window.history?.state?.product : null);
  
  //   this.categoryService.getAllCategories().subscribe((cats: any[]) => {
  //     this.categories = cats.map(cat => cat.categoryName);
  //     this.categoryMap = cats.reduce((map, cat) => {
  //       map[cat.categoryName] = (cat.subCategories || []).map((sc: { name: string }) => sc.name);
  //       return map;
  //     }, {} as Record<string, string[]>);
  
  //     if (product) {
  //       console.log('Product Data:', product);
  
  //       this.productForm.patchValue(product);
  //       this.productForm.get('_id')?.setValue(product._id);
  
  //       this.selectedOptions = product.dropdown || [];
  //       this.productForm.get('dropdown')?.setValue(this.selectedOptions);
  
  //       this.images = product.productImages || [];
  //       this.productForm.get('productImages')?.setValue(this.images);
  
  //       const category = product.category;
  //       this.subCategories = this.categoryMap[category] || [];
  //       this.productForm.get('subCategory')?.setValue(product.subCategory || '');
  
  //       this.allowScheduling = product.allowScheduling || false;
  //       this.productForm.get('allowScheduling')?.setValue(this.allowScheduling);
  //       this.productForm.get('minDuration')?.setValue(product.minDuration || '');
  //       this.productForm.get('maxDuration')?.setValue(product.maxDuration || '');
  //       this.productForm.get('slotHoursGap')?.setValue(product.slotHoursGap || '');
  
  //       this.onAddSlotGap();
  
  //       this.hasVariants = product.hasVariants || false;
  //       this.productForm.get('hasVariants')?.setValue(this.hasVariants);
  //       this.variants = product.variants || [];
  
  //       this.isInventoryMoved = this.hasVariants && this.allowScheduling;
  //       this.isUploadSectionMoved = this.allowScheduling && this.hasVariants;
  
  //       this.hasAddons = product.hasAddons || false;
  //       this.productForm.get('hasAddons')?.setValue(this.hasAddons);
  
  //       this.isActive = product.isActive || false;
  //       this.productForm.get('isActive')?.setValue(this.isActive);
  
  //       this.customTypes = this.variants.reduce((acc, variant) => {
  //         return acc.concat(
  //           (variant.customTypes || []).map((type: { name: string; inputValue?: string; inputType?: string; checked: boolean }) => ({
  //             name: type.name,
  //             inputValue: type.inputValue || '',
  //             inputType: type.inputType || '',
  //             checked: type.checked || false,
  //           }))
  //         );
  //       }, []);
  
  //       console.log('Custom Types for Display:', this.customTypes);
  //     }
  //   });
  
  //   // ⏱ Scheduling-related options
  //   this.hours = [1, 2, 3, 4, 5, 6, 12, 24];
  //   this.days = [1, 2, 3, 7, 14, 30];
  //   this.slotGaps = [0.5, 1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12];
  // }
 product: any;
  flatAddons: any[] = [];
ngOnInit(): void {
  this.loadCategories();

  // Load addons from catsService (assuming it contains categories with addons)
 this.catsService.getCats().subscribe({
  next: (cats: any[] = []) => {
    this.allAddons = cats;
    this.flatAddons = cats.flatMap(cat => cat.addons || []);

    console.log(' All Addon Categories:', this.allAddons);
    console.log(' Flat Addons:', this.flatAddons.map(a => ({ id: a._id, name: a.name })));

    // Patch product form after addons are available
    if (this.product) {
      this.patchProductForm(this.product);
    }
  },
  error: (err) => {
    console.error(' Failed to load addon categories:', err);
  }
});

  // Handle filtering of addons based on input and category selection
  this.addonForm.get('addon')?.valueChanges.subscribe(value => {
    const selectedCategoryName = this.addonForm.get('categoryName')?.value;
    const query = value?.toLowerCase() || '';

    if (!query) {
      this.filteredAddons = [];
      return;
    }

    if (selectedCategoryName) {
      const category = this.allAddons.find((cat: any) => cat.categoryName === selectedCategoryName);
      if (category && category.addons) {
        this.filteredAddons = category.addons.filter((addon: any) =>
          addon.name.toLowerCase().includes(query)
        );
      } else {
        this.filteredAddons = [];
      }
    } else {
      this.filteredAddons = this.allAddons
        .flatMap((cat: any) => (cat.addons || []))
        .filter((addon: any) => addon.name.toLowerCase().includes(query));
    }
  });

  // Reset addon field when category changes
  this.addonForm.get('categoryName')?.valueChanges.subscribe(() => {
    this.addonForm.get('addon')?.setValue('');
    this.filteredAddons = [];
  });

  // Filter for new addon input
  this.newAddonForm.get('addon')?.valueChanges.subscribe(value => {
    if (value && value.trim().length > 0) {
      const query = value.toLowerCase();
      this.filteredNewAddons = this.allAddons
        .flatMap((cat: any) => cat.addons || [])
        .filter((addon: any) => addon.name.toLowerCase().includes(query));
    } else {
      this.filteredNewAddons = [];
    }
  });

  // Load dropdowns
  this.dropdownService.getDropdownOptions().subscribe(data => {
    this.options = data;

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.addonService.getVariantById(id).subscribe({
        next: product => this.patchProductForm(product),
        error: err => console.error('Failed to load product', err)
      });
    }
  });

  // Load tax rates
  this.taxService.getTaxes().subscribe({
    next: taxes => {
      this.taxRates = taxes;
      console.log('Loaded tax rates:', this.taxRates);
    },
    error: err => console.error('Error loading taxes', err)
  });

  // Static values
  this.hours = [1, 2, 3, 4, 5, 6, 12, 24];
  this.days = [1, 2, 3, 7, 14, 30];
  this.slotGaps = [0.5, 1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12];
}


  

  
  private loadCategories(): void {
    this.categoryService.getAllCategories().subscribe((cats: any[]) => {
      this.categories = cats;
      console.log('Loaded categories:', this.categories); // Log categories array
  
      this.categoryMap = cats.reduce((m, c) => {
        m[c.categoryName?.name || ''] = (c.subCategories || []).map((sc: any) => sc.name);
        return m;
      }, {} as Record<string, string[]>);
  
      console.log('Category map:', this.categoryMap); // Log the category map
    });
  }
//  private patchProductForm(product: any) {
//   console.log("Editing product:", product);

//   // Patch main form values (ensure keys match form control names)
//   this.productForm.patchValue(product);
//   this.productForm.get('_id')?.setValue(product._id);

//   // Dropdown options filtering with string ID comparison
//   this.selectedOptions = this.options.filter(opt =>
//     product.dropdown?.some((d: any) => String(d) === String(opt._id))
//   );
//   this.productForm.get('dropdown')?.setValue(this.selectedOptions.map(o => o._id));
//   console.log('Selected dropdown options:', this.selectedOptions);

//   // Images patch
//   this.images = product.productImages || [];
//   this.productForm.get('productImages')?.setValue(this.images);
//   console.log('Product images:', this.images);

//   // Subcategories - ensure array for form control
//   const subCats = Array.isArray(product.subCategories)
//     ? product.subCategories
//     : (product.subCategories ? [product.subCategories] : []);
//   this.subCategories = this.categories.find(cat => String(cat._id) === String(product.category))?.subCategories || [];
//   this.productForm.get('subCategories')?.setValue(subCats);
//   console.log('Subcategories:', this.subCategories);

//   // Scheduling settings
//   this.allowScheduling = product.allowScheduling || false;
//   this.productForm.get('allowScheduling')?.setValue(this.allowScheduling);
//   this.productForm.get('minDuration')?.setValue(product.minDuration || '');
//   this.productForm.get('maxDuration')?.setValue(product.maxDuration || '');
//   this.productForm.get('slotHoursGap')?.setValue(product.slotHoursGap || '');
//   console.log('Allow scheduling:', this.allowScheduling);

//   this.onAddSlotGap();

//   // Variants handling (try variants, variantsItem_id, variants_id)
//   this.hasVariants = product.hasVariants || false;
//   this.productForm.get('hasVariants')?.setValue(this.hasVariants);
//   console.log('Has variants:', this.hasVariants);

//   // Replace this:
// const variantsData = product.variants || product.variantsItem_id || product.variants_id || [];

// // With this:
// const variantItems = product.variantItems || [];

// this.variants = variantItems.map((variantItem: any) => {
//   const rawAddons = variantItem.addons || [];

//   const groupedAddons = rawAddons.map((entry: any) => {
//     const addonId = entry.addonId;
//     const categoryId = entry.categoryId;

//     const addon = this.flatAddons.find((a: any) => String(a._id) === String(addonId));
//     if (!addon) {
//       console.warn('Addon not found for ID:', addonId);
//       return null;
//     }

//     const categoryEntry = this.allAddons.find((cat: any) => String(cat._id) === String(categoryId));
//     const categoryName = typeof categoryEntry?.categoryName === 'object'
//       ? categoryEntry.categoryName?.name || 'N/A'
//       : categoryEntry?.categoryName || 'N/A';

//     const price = parseFloat(addon.price || 0);
//     const taxRate = parseFloat(addon.tax || 0);
//     const taxAmount = +(price * (taxRate / 100)).toFixed(2);

//     return {
//       categoryId,
//       categoryName,
//       addons: [
//         {
//           addonId: addon._id,
//           name: addon.name,
//           price,
//           taxRate,
//           taxAmount
//         }
//       ]
//     };
//   }).filter(Boolean);

//   return {
//     ...variantItem,
//     addons: groupedAddons
//   };
// });


//   console.log('Variants after patch:', this.variants);

//   // Flags based on variants and scheduling
//   this.isInventoryMoved = this.hasVariants && this.allowScheduling;
//   this.isUploadSectionMoved = this.allowScheduling && this.hasVariants;
//   console.log('Is inventory moved:', this.isInventoryMoved);
//   console.log('Is upload section moved:', this.isUploadSectionMoved);

//   // Tax rate patch
//   this.productForm.get('taxRate')?.setValue(product.taxRate);

//   // Addons handling
//   this.hasAddons = product.hasAddons || false;
//   this.productForm.get('hasAddons')?.setValue(this.hasAddons);
//   console.log('Has addons:', this.hasAddons);

//   // Active status
//   this.isActive = product.isActive || false;
//   this.productForm.get('isActive')?.setValue(this.isActive);
//   console.log('Is active:', this.isActive);

//   // Custom types from variants
//   this.customTypes = this.variants.reduce((acc, variant) => {
//     const typesObj = variant.customTypes || {};
//     const typesArray = Object.keys(typesObj).map(key => ({
//       name: key,
//       inputType: typesObj[key].inputType || '',
//       checked: typesObj[key].checked || false
//     }));
//     return acc.concat(typesArray);
//   }, []);

//   console.log('Custom types from variants:', this.customTypes);
// }

private patchProductForm(product: any) {
  console.log("Editing product:", product);

  // Patch main form values (ensure keys match form control names)
  this.productForm.patchValue(product);
  this.productForm.get('_id')?.setValue(product._id);

  // Dropdown options filtering with string ID comparison
  this.selectedOptions = this.options.filter(opt =>
    product.dropdown?.some((d: any) => String(d) === String(opt._id))
  );
  this.productForm.get('dropdown')?.setValue(this.selectedOptions.map(o => o._id));
  console.log('Selected dropdown options:', this.selectedOptions);

  // Images patch
  this.images = product.productImages || [];
  this.productForm.get('productImages')?.setValue(this.images);
  console.log('Product images:', this.images);

  // Subcategories - ensure array for form control
  const subCats = Array.isArray(product.subCategories)
    ? product.subCategories
    : (product.subCategories ? [product.subCategories] : []);
  this.subCategories = this.categories.find(cat => String(cat._id) === String(product.category))?.subCategories || [];
  this.productForm.get('subCategories')?.setValue(subCats);
  console.log('Subcategories:', this.subCategories);

  // Scheduling settings
  this.allowScheduling = product.allowScheduling || false;
  this.productForm.get('allowScheduling')?.setValue(this.allowScheduling);
  this.productForm.get('minDuration')?.setValue(product.minDuration || '');
  this.productForm.get('maxDuration')?.setValue(product.maxDuration || '');
  this.productForm.get('slotHoursGap')?.setValue(product.slotHoursGap || '');
  console.log('Allow scheduling:', this.allowScheduling);

  this.onAddSlotGap();

  // Variants handling (try variants, variantsItem_id, variants_id)
  this.hasVariants = product.hasVariants || false;
  this.productForm.get('hasVariants')?.setValue(this.hasVariants);
  console.log('Has variants:', this.hasVariants);

  // Replace this:
const variantsData = product.variants || product.variantsItem_id || product.variants_id || [];

// With this:
const variantItems = product.variantItems || [];

this.variants = variantItems.map((variantItem: any) => {
  const rawAddons = variantItem.addons || [];

  const groupedAddons = rawAddons.map((entry: any) => {
    const addonId = entry.addonId;
    const categoryId = entry.categoryId;

    const addon = this.flatAddons.find((a: any) => String(a._id) === String(addonId));
    if (!addon) {
      console.warn('Addon not found for ID:', addonId);
      return null;
    }

    const categoryEntry = this.allAddons.find((cat: any) => String(cat._id) === String(categoryId));
    const categoryName = typeof categoryEntry?.categoryName === 'object'
      ? categoryEntry.categoryName?.name || 'N/A'
      : categoryEntry?.categoryName || 'N/A';

    const price = parseFloat(addon.price || 0);
    const taxRate = parseFloat(addon.tax || 0);
    const taxAmount = +(price * (taxRate / 100)).toFixed(2);

    return {
      categoryId,
      categoryName,
      addons: [
        {
          addonId: addon._id,
          name: addon.name,
          price,
          taxRate,
          taxAmount
        }
      ]
    };
  }).filter(Boolean);

  return {
    ...variantItem,
    addons: groupedAddons
  };
});


  console.log('Variants after patch:', this.variants);

  // Flags based on variants and scheduling
  this.isInventoryMoved = this.hasVariants && this.allowScheduling;
  this.isUploadSectionMoved = this.allowScheduling && this.hasVariants;
  console.log('Is inventory moved:', this.isInventoryMoved);
  console.log('Is upload section moved:', this.isUploadSectionMoved);

  // Tax rate patch
  this.productForm.get('taxRate')?.setValue(product.taxRate);

  // Addons handling
  this.hasAddons = product.hasAddons || false;
  this.productForm.get('hasAddons')?.setValue(this.hasAddons);
  console.log('Has addons:', this.hasAddons);

  // Active status
  this.isActive = product.isActive || false;
  this.productForm.get('isActive')?.setValue(this.isActive);
  console.log('Is active:', this.isActive);

  // Custom types from variants
  this.customTypes = this.variants.reduce((acc, variant) => {
    const typesObj = variant.customTypes || {};
    const typesArray = Object.keys(typesObj).map(key => ({
      name: key,
      inputType: typesObj[key].inputType || '',
      checked: typesObj[key].checked || false
    }));
    return acc.concat(typesArray);
  }, []);

  console.log('Custom types from variants:', this.customTypes);
 
// ✅ Patch top-level product addons (not related to variantItems)
const rawAddons = product.addons || [];

this.productAddons = rawAddons.reduce((acc: any[], addonEntry: any) => {
  const addon = this.flatAddons.find((a: any) => String(a._id) === String(addonEntry.addonId));
  const category = this.allAddons.find((cat: any) => String(cat._id) === String(addonEntry.categoryId));

  if (!addon || !category) return acc;

  const categoryName = typeof category.categoryName === 'object'
    ? category.categoryName.name
    : category.categoryName || 'Unknown';

  const price = parseFloat(addon.price || 0);
  const taxRate = parseFloat(addon.tax || 0);
  const taxAmount = +(price * (taxRate / 100)).toFixed(2);

  let categoryGroup = acc.find(g => g.categoryId === category._id);
  if (!categoryGroup) {
    categoryGroup = {
      categoryId: category._id,
      categoryName,
      addons: []
    };
    acc.push(categoryGroup);
  }

  categoryGroup.addons.push({
    addonId: addon._id,
    name: addon.name,
    price,
    taxRate,
    taxAmount
  });

  return acc;
}, [] );


console.log('✅ Patched Product Addons:', this.productAddons);

  
}

  

  
  onCategoryChange() {
    const selectedId = this.productForm.get('category')?.value;
    const selectedCategory = this.categories.find(cat => cat._id === selectedId);
    console.log('Selected category:', selectedCategory);
  
    if (selectedCategory && selectedCategory.subCategories) {
      this.subCategories = selectedCategory.subCategories; // Keep full objects
    } 
  
    this.productForm.get('subCategory')?.setValue('');
    
  }
  
 searchAddon(event: Event) {
  const input = event.target as HTMLInputElement;
  const value = input.value;
  const search = value.toLowerCase().trim();

  if (!search) {
    this.filteredAddons = [];
    return;
  }

  const selectedCategoryId = this.addonForm.get('categoryName')?.value;

  const category = this.allAddons.find(cat => {
    if (typeof cat.categoryName === 'object') {
      return cat.categoryName._id === selectedCategoryId;
    }
    return cat.categoryName === selectedCategoryId;
  });

  if (category) {
    this.filteredAddons = (category.addons || []).filter(
      (addon: any) => addon.name.toLowerCase().includes(search)
    );
  } else {
    this.filteredAddons = this.allAddons
      .flatMap(cat => cat.addons || [])
      .filter((addon: any) => addon.name.toLowerCase().includes(search));
  }

  console.log('Filtered Addons:', this.filteredAddons);
}




// Selected tax info for addonForm
selectedAddonTaxAmount: number | null = null;
selectedAddonTaxRate: number | null = null;

// Selected tax info for newAddonForm (assuming similar structure)
selectedNewAddonTaxAmount: number | null = null;
selectedNewAddonTaxRate: number | null = null;

// Patch form controls when an addon is selected from filtered results
selectAddon(addon: any, formType: 'addonForm' | 'newAddonForm') {
  const price = addon.price || 0;
  const taxRate = addon.tax || 0;

  // Find the matching category from allAddons (get ID too!)
  const categoryMatch = this.allAddons.find(cat =>
    (cat.addons || []).some((a: any) => a._id === addon._id)
  );

  const categoryName = categoryMatch ? categoryMatch.categoryName : 'N/A';
  const categoryId = categoryMatch ? categoryMatch._id : null;

  const enrichedAddon = {
    ...addon,
    categoryName,
    categoryId
  };

  if (formType === 'addonForm') {
    this.addonForm.patchValue({
      categoryName: enrichedAddon.categoryName,
      addon: enrichedAddon.name,
      price: price
    });
    this.selectedAddonTaxRate = taxRate;
    this.selectedAddonTaxAmount = +(price * taxRate / 100).toFixed(2);
    this.filteredAddons = [];
    this.selectedAddon = enrichedAddon;
  } else {
    this.newAddonForm.patchValue({
      categoryName: enrichedAddon.categoryName,
      addon: enrichedAddon.name,
      price: price
    });
    this.selectedNewAddonTaxRate = taxRate;
    this.selectedNewAddonTaxAmount = +(price * taxRate / 100).toFixed(2);
    this.filteredNewAddons = [];
    this.selectedNewAddon = enrichedAddon;
  }
}








//....................................................................//
filteredNewAddons: any[] = [];
// selectedNewAddonTaxRate: number | null = null;
// selectedNewAddonTaxAmount: number = 0;
onNewAddonSearch() {
  const value = this.newAddonForm.get('addon')?.value;
  const search = value?.toLowerCase().trim() || '';

  if (!search) {
    this.filteredNewAddons = [];
    return;
  }

  const selectedCategoryId = this.newAddonForm.get('categoryName')?.value;

  const category = this.allAddons.find(cat => {
    if (typeof cat.categoryName === 'object') {
      return cat.categoryName._id === selectedCategoryId;
    }
    return cat.categoryName === selectedCategoryId;
  });

  if (category) {
    this.filteredNewAddons = (category.addons || []).filter(
      (addon: any) => addon.name.toLowerCase().includes(search)
    );
  } else {
    // If no category selected, search all addons in all categories
    this.filteredNewAddons = this.allAddons
      .flatMap(cat => cat.addons || [])
      .filter((addon: any) => addon.name.toLowerCase().includes(search));
  }

  console.log('Filtered New Addons:', this.filteredNewAddons);
}

//.....................................................................//
  // loadCategories(): void {
  //   this.categoryService.getAllCategories().subscribe((cats: any[]) => {
  //     this.categories = cats.map(cat => cat.categoryName);
  //     this.categoryMap = cats.reduce((map, cat) => {
  //       map[cat.categoryName] = (cat.subCategories || []).map((sc: { name: string }) => sc.name);
  //       return map;
  //     }, {});
  //   });
  // }
  
  toggleScheduling(): void {
    this.allowScheduling = this.productForm.get('allowScheduling')?.value;
  
    if (!this.allowScheduling) {
      this.isInventoryMoved = this.hasVariants;
      this.isUploadSectionMoved = false;
    } else {
      this.isInventoryMoved = true;
      this.isUploadSectionMoved = this.hasVariants;
    }
  
    this.productForm.get('allowScheduling')?.setValue(this.allowScheduling);
  
    // Debugging logs
    console.log('Allow Scheduling:', this.allowScheduling);
  }

  isDeleteConfirmationVisible: boolean = false;
addonIndexToRemove: number | null = null;
variantToModify: any = null;

showDeleteConfirmation(variant: any, categoryIndex: number, addonIndex: number) {
  // Example logic to delete addon
  const confirmDelete = confirm('Are you sure you want to delete this addon?');
  if (confirmDelete) {
    variant.addons[categoryIndex].addons.splice(addonIndex, 1);
    // Optionally, remove category if no addons left
    if (variant.addons[categoryIndex].addons.length === 0) {
      variant.addons.splice(categoryIndex, 1);
    }
  }
}


hideDeleteConfirmation() {
  this.isDeleteConfirmationVisible = false;
  this.variantToModify = null;
  this.addonIndexToRemove = null;
}

executeAddonRemoval() {
  if (this.variantToModify && this.addonIndexToRemove !== null) {
    this.variantToModify.addons.splice(this.addonIndexToRemove, 1);
  }
  this.hideDeleteConfirmation();
}


  deleteAddon(variant: any, index: number) {
    variant.addons.splice(index, 1);
  }
  
  // Methods for Modal Logic
  selectedVariant: any = null; // Stores the variant currently being edited

  openModal(variant:any): void {
    this.selectedVariant=variant;
    this.showModal = true; // Show modal
  }

  closeModal(): void {
    this.showModal = false; // Hide modal
    this.addonForm.reset();
     

  // Clear tax and selected addon details
  this.selectedAddonTaxRate = null;
  this.selectedAddonTaxAmount = null;
  this.selectedAddon = null;
  this.filteredAddons = [];


  }
  
onSubmitModal(): void {
  if (this.addonForm.invalid) {
    this.addonForm.markAllAsTouched();
    return;
  }

  if (!this.selectedVariant) {
    alert('Please select a variant first.');
    return;
  }

  if (!this.selectedAddon) {
    alert('Please select a valid addon.');
    return;
  }

  const price = parseFloat(this.addonForm.value.price) || 0;
  const taxRate = this.selectedAddonTaxRate ?? 0;
  const taxAmount = +(price * taxRate / 100).toFixed(2);

  const matchedCategory = this.allAddons.find(cat =>
    (cat.addons || []).some((a: any) => a._id === this.selectedAddon._id)
  );

  const categoryName = matchedCategory?.categoryName || 'Unknown';
  const categoryId = matchedCategory?._id;

  if (!categoryId) {
    alert('Unable to find category for selected addon.');
    return;
  }

  const newAddon = {
    addonId: this.selectedAddon._id,
    name: this.selectedAddon.name,
    price: price,
    taxRate: taxRate,
    taxAmount: taxAmount
  };

  if (!this.selectedVariant.addons) {
    this.selectedVariant.addons = [];
  }

  //  Avoid exact duplicates (same categoryId + addonId)
  const isDuplicate = this.selectedVariant.addons.some(
    (block: any) =>
      block.categoryId === categoryId &&
      block.addons.some((a: any) => a.addonId === newAddon.addonId)
  );

  if (isDuplicate) {
    alert('This add-on is already added.');
    return;
  }

  //  Always push as separate category block
  this.selectedVariant.addons.push({
    categoryId,
    categoryName,
    addons: [newAddon]
  });

  this.addonForm.reset();
  this.selectedAddon = null;
  this.selectedAddonTaxRate = null;
  this.selectedAddonTaxAmount = 0;
  this.filteredAddons = [];

  this.closeModal();
}



getCategoryName(categoryName: any): string {
  if (!categoryName) return 'N/A';
  if (typeof categoryName === 'string') return categoryName;
  if (typeof categoryName === 'object') return categoryName.name || 'N/A';
  return 'N/A';
}

getCategoryId(categoryName: any): string {
  if (!categoryName) return '';
  if (typeof categoryName === 'string') return categoryName;
  if (typeof categoryName === 'object') return categoryName._id || '';
  return '';
}

getAddonName(addonId: string): string {
  for (const cat of this.allAddons) {
    const match = (cat.addons || []).find((a: any) => a._id === addonId);
    if (match) return match.name;
  }
  return 'Unknown Addon';
}

getCategoryNameFromId(categoryId: string): string {
  const match = this.categories.find((c: any) => c._id === categoryId);
  return match?.name || 'Unknown Category';
}





  
  openNewModal(): void {
    this.showNewModal = true;
  }
  
  closeNewModal(): void {
    this.showNewModal = false;
  }
  
// onSubmitNewModal(): void {
//   if (this.newAddonForm.invalid) {
//     this.newAddonForm.markAllAsTouched();
//     return;
//   }

//   if (!this.selectedNewAddon) {
//     alert('Please select a valid addon.');
//     return;
//   }

//   const price = parseFloat(this.newAddonForm.value.price) || 0;
//   const taxRate = this.selectedNewAddonTaxRate ?? 0;
//   const taxAmount = +(price * taxRate / 100).toFixed(2);

//   const selectedCategoryId = this.newAddonForm.value.categoryName;

//   const matchedCategory = this.allAddons.find(cat => {
//     const catId = cat.categoryName?._id || cat.categoryName;
//     return catId === selectedCategoryId;
//   });

//   if (!matchedCategory) {
//     alert('Unable to find category for selected addon.');
//     return;
//   }

//   const categoryId = matchedCategory.categoryName?._id || matchedCategory.categoryName || null;
//   const categoryName =
//     typeof matchedCategory.categoryName === 'object'
//       ? matchedCategory.categoryName.name
//       : matchedCategory.categoryName || 'Unknown';

//   if (!categoryId) {
//     alert('Category ID not found for selected addon.');
//     return;
//   }

//   const newAddon = {
//     addonId: this.selectedNewAddon._id,
//     name: this.selectedNewAddon.name,
//     price,
//     taxRate,
//     taxAmount,
//     categoryId,
//     categoryName
//   };

//   console.log('Saved Addon:', newAddon);

//   // ✅ Push to display list for UI
//   if (!this.addons) {
//     this.addons = [];
//   }

//   this.addons.push({
//     category: {
//       categoryName: categoryName
//     },
//     name: newAddon.name,
//     price: newAddon.price,
//     taxRate: newAddon.taxRate,
//     taxAmount: newAddon.taxAmount
//   });

//   // Reset form and state
//   this.newAddonForm.reset();
//   this.selectedNewAddon = null;
//   this.selectedNewAddonTaxRate = null;
//   this.selectedNewAddonTaxAmount = 0;
//   this.filteredNewAddons = [];

//   this.closeNewModal();
// }
 onSubmitNewModal(): void {
  if (this.newAddonForm.invalid) {
    this.newAddonForm.markAllAsTouched();
    return;
  }

  if (!this.selectedNewAddon) {
    alert('Please select a valid addon.');
    return;
  }

  const price = parseFloat(this.newAddonForm.value.price) || 0;
  const taxRate = this.selectedNewAddonTaxRate ?? 0;
  const taxAmount = +(price * taxRate / 100).toFixed(2);

  const selectedCategoryId = this.newAddonForm.value.categoryName;

  const matchedCategory = this.allAddons.find(cat => {
    const catId = typeof cat.categoryName === 'object'
      ? cat.categoryName._id?.toString()
      : cat.categoryName?.toString();
    return catId === selectedCategoryId?.toString();
  });

  if (!matchedCategory) {
    alert('Unable to find category for selected addon.');
    return;
  }

  const categoryId = typeof matchedCategory.categoryName === 'object'
    ? matchedCategory.categoryName._id
    : matchedCategory.categoryName;

  const categoryName = typeof matchedCategory.categoryName === 'object'
    ? matchedCategory.categoryName.name
    : matchedCategory.categoryName || 'Unknown';

  if (!categoryId) {
    alert('Category ID not found for selected addon.');
    return;
  }

  const newAddon = {
    addonId: this.selectedNewAddon._id,
    name: this.selectedNewAddon.name,
    price,
    taxRate,
    taxAmount,
    categoryId,
    categoryName
  };

  console.log('Saved Addon:', newAddon);

  if (!this.productAddons) {
    this.productAddons = [];
  }

  // Find or create category group (compare IDs as strings)
  let categoryGroup = this.productAddons.find(g => g.categoryId?.toString() === categoryId?.toString());
  if (!categoryGroup) {
    categoryGroup = {
      categoryId,
      categoryName,
      addons: []
    };
    this.productAddons.push(categoryGroup);
  }

  // Optional: prevent duplicates
 if (!categoryGroup.addons.find((a: any) => a.addonId === newAddon.addonId)) {
  categoryGroup.addons.push({
    addonId: newAddon.addonId,
    name: newAddon.name,
    price: newAddon.price,
    taxRate: newAddon.taxRate,
    taxAmount: newAddon.taxAmount
  });
}


  if (!this.addons) {
    this.addons = [];
  }

  this.addons.push({
    category: {
      categoryName: categoryName
    },
    name: newAddon.name,
    price: newAddon.price,
    taxRate: newAddon.taxRate,
    taxAmount: newAddon.taxAmount
  });

  this.newAddonForm.reset();
  this.selectedNewAddon = null;
  this.selectedNewAddonTaxRate = null;
  this.selectedNewAddonTaxAmount = 0;
  this.filteredNewAddons = [];

  this.closeNewModal();
}
  
  setAddonForDeletion(addon: any): void {
    this.addonToDelete = addon;
  }
  
  
  exuetDeleteAddon(): void {
    if (!this.addonToDelete) {
      return;
    }
    // If you are deleting from a global addons list:
    const index = this.addons.findIndex((a: any) =>
      a.name === this.addonToDelete.name && a.category === this.addonToDelete.category
    );
    if (index !== -1) {
      this.addons.splice(index, 1);
      console.log("Addon deleted:", this.addonToDelete);
    }
    // Clear the property after deletion
    this.addonToDelete = null;
  }
  isDeleteAddonConfirmationVisible: boolean = false;
  addonToDelete: any = null; // Store the selected addon for deletion

  showDeleteAddonConfirmation(addon: any): void {
    this.addonToDelete = addon;
    this.isDeleteAddonConfirmationVisible = true;
  }
  
  hideDeleteAddonConfirmation(): void {
    this.isDeleteAddonConfirmationVisible = false;
    this.addonToDelete = null;
  }
  
  confirmDeleteAddon(): void {
    if (!this.addonToDelete) return;
  
    // Remove the addon from the list
    const index = this.addons.findIndex(
      (a) => a.name === this.addonToDelete.name && a.category === this.addonToDelete.category
    );
    
    if (index !== -1) {
      this.addons.splice(index, 1);
      console.log("Addon deleted:", this.addonToDelete);
    }
  
    // Close the modal and reset the stored addon
    this.hideDeleteAddonConfirmation();
  }
  
  
  toggleVariants(): void {
    console.log('Toggling Variants:', this.hasVariants);
  
    // Handle `hasVariants` toggle and UI adjustments
    if (this.hasVariants) {
      // Inventory and upload section adjustments based on scheduling
      this.isInventoryMoved = true; // Show inventory section
      this.isUploadSectionMoved = this.allowScheduling; // Move upload images section only if scheduling is enabled
      this.variants = [];
    } else {
      // Reset sections if variants are disabled
      this.isUploadSectionMoved = false; // Reset upload section to default position
      this.isInventoryMoved = this.allowScheduling; // Hide inventory section unless scheduling is active
  
      // Clear variants when `hasVariants` is unchecked
      this.variants = [];
    }
  
    // Debugging logs
    console.log('Is Inventory Moved:', this.isInventoryMoved);
    console.log('Is Upload Section Moved:', this.isUploadSectionMoved);
    console.log('Variants:', this.variants);
  }
    
  
  
  toggleAddons(): void {
    console.log('Toggling Addons:', this.hasAddons);
    if (this.hasAddons) {
      this.isInventoryMoved = true;
    } else {
      this.isInventoryMoved = this.allowScheduling || this.hasVariants;
    }
    console.log('isInventoryMoved:', this.isInventoryMoved);
  }
  
  
  
  
  onAddSlotGap(): void {
    const startTime = 8; // Start time in hours (24-hour format)
    const endTime = 20; // End time in hours (7:00 PM in 24-hour format)
    const selectedGap = parseFloat(this.productForm.get('slotHoursGap')?.value); // Get selected gap in fractional hours
  
    this.selectedSlotGaps = []; // Clear previous slots
  
    if (selectedGap) {
      // Special case for 11-hour gap: Show only one slot (8:00 AM - 7:00 PM)
  
      // For other gaps, calculate valid slots within the range
      let currentTime = startTime;
  
      while (currentTime < endTime) {
        const nextTime = currentTime + selectedGap;
  
        // If the next slot exceeds the end time, stop processing
        if (nextTime > endTime) {
          break;
        }
  
        // Add valid slots only if they fit the range
        const slotStart = this.formatTime(currentTime);
        const slotEnd = this.formatTime(nextTime);
        this.selectedSlotGaps.push(`${slotStart} - ${slotEnd}`);
  
        currentTime = nextTime; // Move to the next time slot
      }
    }
  }
  
  formatTime(time: number): string {
    const hour = Math.floor(time); // Extract hour
    const minute = (time % 1) * 60; 
    const period = hour < 12 ? 'AM' : 'PM';
    const adjustedHour = hour % 12 === 0 ? 12 : hour % 12; // Convert to 12-hour format
    const formattedMinute = minute === 0 ? '00' : '30'; // Format minutes (00 or 30)
    return `${adjustedHour}:${formattedMinute} ${period}`;
  }
  
  



  // Image Upload Properties
  images: string[] = []; // Array to store image URLs
  selectedImage: number | null = null; // Index of the starred (enlarged) image
  

  // // Map of categories to sub-categories
  // categoryMap: { [key: string]: string[] } = {
  //   Fruits: ['Local Fruits', 'Tropical Fruits', 'Imported Fruits'],
  //   Vegetables: ['Leafy Greens', 'Root Vegetables', 'Seasonal Vegetables'],
  //   Dairy: ['Milk', 'Cheese', 'Yogurt'],
  // };

  
  calculateValuesForVariant(variant: any): void {
    const price = parseFloat(variant.price) || 0;
    const packagingCharge = parseFloat(this.productForm.get('packagingCharge')?.value) || 0;
  
    const selectedTax = this.taxRates.find(t => t._id === this.productForm.get('taxRate')?.value);
    const taxRate = selectedTax?.taxRate || 0;
  
    const commissionRate = parseFloat(this.productForm.get('commissionRate')?.value) / 100 || 0.12;
  
    let commission = 0;
    let tax = 0;
  
    if (price > 0) {
      commission = parseFloat((price * commissionRate).toFixed(2));
  
      // ✅ Correct: Tax should be on price, not price + commission
      tax = parseFloat((price * (taxRate / 100)).toFixed(2));
  
      // Final customer price includes price + commission + tax + packaging
      variant.customerPrice = parseFloat((price + commission + tax + packagingCharge).toFixed(2));
    } else {
      variant.customerPrice = parseFloat(packagingCharge.toFixed(2));
    }
  
    // Store calculated values for UI
    variant.taxCalculated = tax;
    variant.commissionCalculated = commission;
    variant.packagingChargeCalculated = packagingCharge;
  
    // Logging for debugging
    console.log("Variant price:", price);
    console.log("Tax Rate:", taxRate);
    console.log("Commission Rate:", commissionRate);
    console.log("Commission Calculated:", commission);
    console.log("Tax Calculated:", tax);
    console.log("Packaging Charge:", packagingCharge);
    console.log("Customer Price:", variant.customerPrice);
  }
  
  
  



// onSave(): void {
//   if (this.productForm.valid) {
//     // Extract and validate category
//     const categoryControlValue = this.productForm.get('category')?.value;
//     const categoryId = categoryControlValue
//       ? (typeof categoryControlValue === 'string'
//           ? categoryControlValue
//           : categoryControlValue._id)
//       : null;

//     // Extract and validate subCategories
//     const subCategoriesControlValue = this.productForm.get('subCategories')?.value;
//     const subCategoryId = subCategoriesControlValue
//       ? (typeof subCategoriesControlValue === 'string'
//           ? subCategoriesControlValue
//           : subCategoriesControlValue._id)
//       : null;

//     // Build restData safely
//     const restData: any = {
//       ...this.productForm.value,
//       _id: this.productForm.get('_id')?.value,
//       category: categoryId,
//     };

//     if (subCategoryId) {
//       restData.subCategories = subCategoryId;
//     }

//     // Flatten variantItemsData with safe ObjectId mapping
//     const variantItemsData = this.variants.map(variant => {
//       const addons = (variant.addons ?? []).flatMap((categoryBlock: any) =>
//         (categoryBlock.addons ?? []).map((addon: any) => ({
//           categoryId: categoryBlock?.categoryId
//             ? (typeof categoryBlock.categoryId === 'string'
//                 ? categoryBlock.categoryId
//                 : categoryBlock.categoryId._id || '')
//             : '',
//           addonId: addon?.addonId
//             ? (typeof addon.addonId === 'string'
//                 ? addon.addonId
//                 : addon.addonId._id || '')
//             : '',
//         }))
//       );

//       const customTypes = Array.isArray(variant.customTypes)
//         ? variant.customTypes.map((customType: any) => ({
//             name: customType.name || '',
//             inputType: customType.inputType || '',
//           }))
//         : variant.customTypes || {};

//       return {
//         ...variant,
//         addons,
//         customTypes,
//       };
//     });

//     const formData = {
//       ...restData,
//       variantItemsData,
//     };

//     console.log('Final formData:', formData);

//     // Save or update based on _id
//     if (formData._id) {
//       this.addonService.updateVariant(formData._id, formData).subscribe({
//         next: () => {
//           alert('Product updated successfully!');
//           this.router.navigate(['/sidebar/form']);
//         },
//         error: (err) => {
//           console.error('Update failed:', err);
//           alert('Failed to update the product. Please try again.');
//         },
//       });
//     } else {
//       this.addonService.createVariant(formData).subscribe({
//         next: () => {
//           alert('Product created successfully!');
//           this.router.navigate(['/sidebar/form']);
//         },
//         error: (err) => {
//           console.error('Creation failed:', err);
//           alert('Failed to create the product. Please try again.');
//         },
//       });
//     }
//   } else {
//     this.productForm.markAllAsTouched();
//     console.error('Form is invalid. Please correct the errors.');
//   }
// }
productAddons: any[] = [];
onSave(): void {
  if (this.productForm.valid) {
    const categoryControlValue = this.productForm.get('category')?.value;
    const categoryId = typeof categoryControlValue === 'string'
      ? categoryControlValue
      : categoryControlValue?._id;

    const subCategoriesControlValue = this.productForm.get('subCategories')?.value;
    const subCategoryId = typeof subCategoriesControlValue === 'string'
      ? subCategoriesControlValue
      : subCategoriesControlValue?._id;

    const hasVariants = this.productForm.get('hasVariants')?.value;
    const hasAddons = this.productForm.get('hasAddons')?.value;

    const restData: any = {
      ...this.productForm.value,
      _id: this.productForm.get('_id')?.value,
      category: categoryId,
    };

    if (subCategoryId) {
      restData.subCategories = subCategoryId;
    }

    // Helper function to resolve category and addon IDs from names or IDs
    const resolveCategoryAndAddonIds = (categoryIdOrName: string, addonIdOrName: string) => {
      // Find category object by _id or categoryName
      const categoryObj = this.allAddons.find(cat =>
        cat._id === categoryIdOrName || cat.categoryName === categoryIdOrName
      );
      if (!categoryObj) {
        console.warn(`Category not found for: ${categoryIdOrName}`);
        return { categoryId: '', addonId: '' };
      }

      // Find addon object inside category by _id or name
      const addonObj = categoryObj.addons?.find((addon: any) =>
  addon._id === addonIdOrName || addon.name === addonIdOrName
);


      return {
        categoryId: categoryObj._id,
        addonId: addonObj ? addonObj._id : '',
      };
    };

    if (hasVariants) {
      // Variants enabled — map variants and their addons correctly
      const variantItemsData = this.variants.map(variant => {
        const addons = (variant.addons ?? []).flatMap((categoryBlock: any) =>
          (categoryBlock.addons ?? []).map((addon: any) => {
            return resolveCategoryAndAddonIds(
              typeof categoryBlock.categoryId === 'string' ? categoryBlock.categoryId : categoryBlock.categoryId?._id || '',
              typeof addon.addonId === 'string' ? addon.addonId : addon.addonId?._id || ''
            );
          })
        );

        const customTypes = Array.isArray(variant.customTypes)
          ? variant.customTypes.map((customType: any) => ({
              name: customType.name || '',
              inputType: customType.inputType || '',
            }))
          : variant.customTypes || {};

        return {
          ...variant,
          addons,
          customTypes,
        };
      });

      restData.variantItemsData = variantItemsData;
      restData.addons = []; // don't send root level addons if variants exist
    } else if (hasAddons) {
      // No variants but product has addons — flatten productAddons correctly as objects
      const addons = (this.productAddons ?? []).flatMap((categoryBlock: any) => {
        return (categoryBlock.addons ?? []).map((addon: any) => {
          return resolveCategoryAndAddonIds(
            typeof categoryBlock.categoryId === 'string' ? categoryBlock.categoryId : categoryBlock.categoryId?._id || '',
            typeof addon.addonId === 'string' ? addon.addonId : addon.addonId?._id || ''
          );
        });
      });

      restData.addons = addons;
    } else {
      restData.addons = [];
    }

    console.log('Final formData:', restData);

    const saveOperation = restData._id
      ? this.addonService.updateVariant(restData._id, restData)
      : this.addonService.createVariant(restData);

    saveOperation.subscribe({
      next: () => {
        alert(`Product ${restData._id ? 'updated' : 'created'} successfully!`);
        this.router.navigate(['/sidebar/form']);
      },
      error: (err) => {
        console.error('Save failed:', err);
        alert('Failed to save the product. Please try again.');
      },
    });
  } else {
    this.productForm.markAllAsTouched();
    console.error('Form is invalid. Please correct the errors.');
  }
}

  
  
  

  // Add a new keyword to the list
onAddKeyword(): void {
  const keyword = this.productForm.get('keywordSelection')?.value?.trim(); // Get and trim the input value
  if (keyword && !this.selectedKeywords.includes(keyword)) {
    this.selectedKeywords.push(keyword); // Add keyword to local array
    this.productForm.get('keyword')?.setValue(this.selectedKeywords); // Set updated array in form control
  }

  // Reset the input field
  this.productForm.get('keywordSelection')?.setValue('');
}

// Remove a keyword from the list
onRemoveKeyword(keyword: string): void {
  this.selectedKeywords = this.selectedKeywords.filter(k => k !== keyword); // Remove from local array
  this.productForm.get('keyword')?.setValue(this.selectedKeywords); // Update form control with modified array
}

onAddOption(): void {
  const selectedId = this.productForm.get('dropdownSelection')?.value;
  const selectedObj = this.options.find(opt => opt._id === selectedId);

  if (selectedObj && !this.selectedOptions.some(o => o._id === selectedId)) {
    this.selectedOptions.push(selectedObj); // full object for display
    this.productForm.get('dropdown')?.setValue(this.selectedOptions.map(o => o._id)); // just ids for backend
  }

  this.productForm.get('dropdownSelection')?.setValue('');
}


onRemoveOption(optionId: string): void {
  this.selectedOptions = this.selectedOptions.filter(id => id !== optionId);
  this.productForm.get('dropdown')?.setValue(this.selectedOptions);
}


   
// onCategoryChange(): void {
//   const selectedCategory = this.productForm.get('category')?.value;
//   this.subCategories = this.categoryMap[selectedCategory] || [];
//   this.productForm.get('subCategory')?.setValue('');
// }

addSubCategory(category: string, subCategory: { _id: string; name: string; description?: string }): void {
  // Check if the category exists and subCategory is not already added
  if (this.categoryMap[category] && !this.categoryMap[category].some(sc => sc._id === subCategory._id)) {
    // Add the new subCategory to the categoryMap
    this.categoryMap[category].push(subCategory);

    // Update displayed subCategories if the selected category is the one being updated
    if (this.productForm.get('category')?.value === category) {
      // Ensure the displayed subCategories are updated when the category is selected
      this.subCategories = [...this.categoryMap[category]];

      // Also update the form control for subCategories
      this.productForm.get('subCategories')?.setValue([...this.categoryMap[category]]);
    }
  }
}




addCategory(newCategory: string): void {
  // Check if the category is not already in the categories list
  if (!this.categories.includes(newCategory)) {
    this.categories.push(newCategory);
    this.categoryMap[newCategory] = []; // Initialize with an empty sub-category list

    // Optionally, set the new category as selected (if needed)
    this.productForm.get('category')?.setValue(newCategory);

    // Optionally, you can also handle sub-category population for the new category if required
    this.subCategories = []; // Clear any pre-existing sub-categories, or set to a default
  }
}


  
  // Open file picker
  onAddImage(): void {
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    fileInput.click();
  }
  
 
  

  
  
  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      for (let i = 0; i < input.files.length; i++) {
        const file = input.files[i];
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string' && !this.images.includes(reader.result)) {
            this.images.push(reader.result);
  
            const currentImages = this.productForm.value.productImages || [];
            this.productForm.patchValue({
              productImages: [...currentImages, reader.result]
            });
          }
        };
        reader.readAsDataURL(file);
      }
    }
  }

  previewImage(file: File): void {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        this.imagePreviews.push(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }
 

onStarClick(index: number): void {
  // Toggle enlargement for the clicked image container
  this.selectedImageIndex = this.selectedImageIndex === index ? null : index;
}


// Track hovered image index
hoveredImageIndex: number | null = null;

onHover(index: number): void {
  this.hoveredImageIndex = index; // Only show buttons for this image
}

onHoverOut(): void {
  this.hoveredImageIndex = null; // Hide buttons for this image
}


onRemoveImage(index: number): void {
  // Remove the image from the images array
  this.images.splice(index, 1);

  // Remove the corresponding file from the selectedFiles array
  this.selectedFiles.splice(index, 1);

  // Update the form control with the remaining file names
  this.productForm.patchValue({
    productImages: this.selectedFiles.map(file => file.name)
  });

  // Reset the selectedImageIndex if necessary
  if (this.selectedImageIndex === index) {
    this.selectedImageIndex = null;
  } else if (this.selectedImageIndex !== null && this.selectedImageIndex > index) {
    this.selectedImageIndex -= 1;
  }
}

  // Toggle image size (enlarge or reset)
  onToggleImageSize(index: number): void {
    this.selectedImageIndex = this.selectedImageIndex === index ? null : index; // Toggle enlargement
  }
  

}
