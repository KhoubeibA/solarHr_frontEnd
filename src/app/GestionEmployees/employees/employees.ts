import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { EmployeeServ } from '../../services/employee-serv';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-employees',
  standalone: false,
  templateUrl: './employees.html',
  styleUrls: ['./employees.css']
})
export class Employees implements OnInit {
 constructor(private employeeService: EmployeeServ,private cd: ChangeDetectorRef) {}
  // Données
  employees: any[] = [];
  filteredEmployees: any[] = [];
  loading = true;
  showEmployeeModal = false;
newEmployee = {
  employee_number: null,
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  position: 'Technicien',           // Valeur par défaut
  department: 'Maintenance',         // Valeur par défaut
  hire_date: new Date().toISOString().split('T')[0]  // Date du jour par défaut
};

createEmployee(): void {
  
  this.employeeService.create(this.newEmployee).subscribe({
    next: (response) => {
      console.log('Employé créé avec ID:', response.id);
      // 1. Fermer d'abord le modal
  this.closeEmployeeModal();
  
  // 2. Attendre que le modal soit fermé
  setTimeout(() => {
    // 3. Puis charger les données
    this.loadEmployees();
    
    // 4. Enfin afficher le message
    Swal.fire({
      title: 'Succès!',
      text: 'Employé ajouté avec succès',
      icon: 'success',
      timer: 1000,
      showConfirmButton: false,
    });
  }, 300);
    },
    error: (error) => {
      console.error('Erreur détaillée:', error);
      
      // Message d'erreur personnalisé selon le type d'erreur
      let errorMessage = 'Une erreur est survenue lors de la création';
      
      if (error.status === 400) {
        errorMessage = 'Données invalides. Vérifiez les champs saisis.';
      } else if (error.status === 409) {
        errorMessage = 'Un employé avec ce CIN existe déjà.';
      } else if (error.status === 500) {
        errorMessage = 'Erreur serveur. Veuillez réessayer plus tard.';
      } else if (error.error?.message) {
        errorMessage = error.error.message;
      }
      
      // Alerte d'erreur
      Swal.fire({
        title: 'Erreur!',
        text: errorMessage,
        icon: 'error',
        confirmButtonText: 'OK',
        confirmButtonColor: '#dc3545'
      });
      
    }
  });
}

updateEmployee(): void {
  this.employeeService.updateEmployee(this.selectedEmployee).subscribe({
    next: (response) => {
      console.log('Modification enregistrée:', response.id); 
      // fermer le modal immédiatement
      this.showEditEmployeeModal = false;

      // recharger les employés
      this.loadEmployees();
  // 2. Attendre que le modal soit fermé
  setTimeout(() => {
    Swal.fire({
      title: 'Succès!',
      text: 'Modification enregistrée',
      icon: 'success',
      timer: 1000,
      showConfirmButton: false,
    });
  }, 300);
    },
    error: (error) => {
      console.error('Erreur détaillée:', error);
      
      let errorMessage = 'Une erreur est survenue lors de la modification';
  
  if (error.status === 400) {
    errorMessage = 'Données invalides. Vérifiez les champs saisis.';
  } else if (error.status === 404) {
    errorMessage = 'L\'employé à modifier n\'existe pas ou a été supprimé.';
  } else if (error.status === 409) {
    errorMessage = 'Conflit : un employé avec ce CIN existe déjà.';
  } else if (error.status === 403) {
    errorMessage = 'Vous n\'avez pas les droits pour modifier cet employé.';
  } else if (error.status === 401) {
    errorMessage = 'Session expirée. Veuillez vous reconnecter.';
  } else if (error.status === 500) {
    errorMessage = 'Erreur serveur. Veuillez réessayer plus tard.';
  } else if (error.error?.message) {
    errorMessage = error.error.message;
  } else if (error.message) {
    errorMessage = error.message;
  }

      // Alerte d'erreur
      Swal.fire({
        title: 'Erreur!',
        text: errorMessage,
        icon: 'error',
        confirmButtonText: 'OK',
        confirmButtonColor: '#dc3545'
      });
      
    }
  });
}

deleteEmployee(id: number): void {

  Swal.fire({
    title: 'Êtes-vous sûr ?',
    text: "Cette action va supprimer l'employé avec définitivement !",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#dc3545',
    cancelButtonColor: '#6c757d',
    confirmButtonText: 'Oui, supprimer',
    cancelButtonText: 'Annuler'
  }).then((result) => {

    if (result.isConfirmed) {

      this.employeeService.deleteEmployee(id).subscribe({

        next: () => {

          // recharger les employés
          this.loadEmployees();

          Swal.fire({
            title: 'Supprimé!',
            text: 'Employé supprimé avec succès.',
            icon: 'success',
            timer: 1200,
            showConfirmButton: false
          });

        },

        error: (error) => {

          console.error('Erreur suppression:', error);

          let errorMessage = 'Une erreur est survenue lors de la suppression';

          if (error.status === 404) {
            errorMessage = "L'employé n'existe pas ou a déjà été supprimé.";
          } 
          else if (error.status === 403) {
            errorMessage = "Vous n'avez pas les droits pour supprimer cet employé.";
          } 
          else if (error.status === 401) {
            errorMessage = "Session expirée. Veuillez vous reconnecter.";
          } 
          else if (error.status === 500) {
            errorMessage = "Erreur serveur. Veuillez réessayer plus tard.";
          } 
          else if (error.error?.message) {
            errorMessage = error.error.message;
          }

          Swal.fire({
            title: 'Erreur!',
            text: errorMessage,
            icon: 'error',
            confirmButtonColor: '#dc3545'
          });

        }

      });

    }

  });

}

openEmployeeModal() {
  this.showEmployeeModal = true;
}

closeEmployeeModal() {
  this.showEmployeeModal = false;
}
 showEditEmployeeModal = false;

selectedEmployee: any = {};

statusList = ['Actif','Congé','Suspendu','Démissionné'];

allowedStatuses: any = {
  'Actif': ['Disponible'],
  'Congé': ['Indisponible'],
  'Suspendu': ['Indisponible'],
  'Démissionné': ['Indisponible']
};
getAvailabilityOptions() {
  const status = this.selectedEmployee?.employment_status;
  return this.allowedStatuses[status] || [];
}
openEditEmployeeModal(emp: any) {
  this.selectedEmployee = { ...emp };
  this.showEditEmployeeModal = true;
}
closeEditEmployeeModal() {
  this.showEditEmployeeModal = false;
}
updateAvailability(){
  const status = this.selectedEmployee.employment_status;

  if(this.allowedStatuses[status]){
    this.selectedEmployee.availability_status =
      this.allowedStatuses[status][0];
  }
}
  ngOnInit(): void {
    this.loadEmployees();
  }
  loadEmployees():void{
    this.employeeService.getEmployees().subscribe({
      next: (data) => {
        this.employees = data;
        this.applyFilters(); 
        this.loading = false;
         this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Erreur API:', err);
        this.loading = false;
         this.cd.detectChanges();
      }
    });
  }
  // =============================
  // FILTRES
  // =============================

  searchTerm: string = '';
  statusFilter: string = '';
  departmentFilter: string = '';

  statusOptions: string[] = ['Actif', 'Congé', 'Suspendu'];
  departmentOptions: string[] = [
  'Installation',
  'Maintenance',
  "Bureau d'études",
  'Administration',
  'Commercial'
];

  applyFilters(): void {
    this.filteredEmployees = this.employees.filter(emp => {

      const matchesSearch =
        this.searchTerm === '' ||
        emp.first_name?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        emp.last_name?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        emp.email?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        emp.employee_number?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        emp.position?.toLowerCase().includes(this.searchTerm.toLowerCase());

      const matchesStatus =
        this.statusFilter === '' ||
        emp.employment_status === this.statusFilter;

      const matchesDepartment =
        this.departmentFilter === '' ||
        emp.department === this.departmentFilter;

      return matchesSearch && matchesStatus && matchesDepartment;
    });

    this.calculateTotalPages();
    this.currentPage = 1;
  }

  // =============================
  // PAGINATION
  // =============================

  currentPage: number = 1;
  itemsPerPage: number = 5;
  totalPages: number = 1;

  calculateTotalPages(): void {
    this.totalPages = Math.ceil(this.filteredEmployees.length / this.itemsPerPage);
    if (this.totalPages === 0) this.totalPages = 1;
  }

  get paginatedEmployees(): any[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredEmployees.slice(startIndex, startIndex + this.itemsPerPage);
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  getPages(): number[] {
    const pages: number[] = [];
    const maxVisiblePages = 5;

    if (this.totalPages <= maxVisiblePages) {
      for (let i = 1; i <= this.totalPages; i++) {
        pages.push(i);
      }
    } else {
      let start = Math.max(1, this.currentPage - 2);
      let end = Math.min(this.totalPages, start + maxVisiblePages - 1);

      if (end - start < maxVisiblePages - 1) {
        start = Math.max(1, end - maxVisiblePages + 1);
      }

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
    }

    return pages;
  }

  // =============================
  // BADGES
  // =============================

  getStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'Actif': 'badge-success',
      'Congé': 'badge-warning',
      'Suspendu': 'badge-danger'
    };
    return classes[status] || 'badge-secondary';
  }

  getAvailabilityClass(availability: string): string {
    const classes: { [key: string]: string } = {
      'Disponible': 'badge-success',
      'En mission': 'badge-info',
      'Indisponible': 'badge-danger'
    };
    return classes[availability] || 'badge-secondary';
  }

  // =============================
  // UTILS
  // =============================

  min(a: number, b: number): number {
    return Math.min(a, b);
  }
}