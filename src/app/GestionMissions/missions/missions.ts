import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { MissionService } from '../../services/mission-service';
import { of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';

@Component({
  selector: 'app-missions',
  standalone: false,
  templateUrl: './missions.html',
  styleUrls: ['./missions.css']
})
export class Missions implements OnInit {

  missions: any[] = [];
  newMission = {
  title: '',
  description: '',
  location: '',
  start_date: '',
  end_date: '',
  status: 'Planifiée'
};
  filteredMissions: any[] = [];
  loading = true;
  showMissionModal=false;
  showEditMissionModal: boolean = false;
selectedMission: any = {
  title: '',
  description: '',
  location: '',
  start_date: '',
  end_date: '',
  status: ''
};
missionStatusList: string[] = ['Planifiée','En cours','Terminée','Annulée'];
  constructor(private missionService: MissionService,private cd: ChangeDetectorRef,
    private route: Router
  ) {}
  viewMissionDetails(mission: any): any {
  this.route.navigate(['/MissionDetails',mission.id]);
}
  ngOnInit(): void {
    this.missionService.getMissions().subscribe({
      next: (data) => {
        this.loading = false;
        this.missions = data;
        this.applyFilters(); 
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Erreur API:', err);
        this.loading = false;
        this.cd.detectChanges();
      }
    });
  }
  loadMissions(): void {
  this.loading = true;

  this.missionService.getMissions().subscribe({
    next: (data) => {
      this.missions = data;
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
  openMissionModal(){
    this.showMissionModal=true;
  }
  closeMissionModal(){
    this.showMissionModal=false;
  }

  //ajout mission
  createMission():void {
  this.missionService.createMission(this.newMission).subscribe({
    next: (res) => {
      this.missionService.getMissions().subscribe({
      next: (data) => {
        this.loading = false;
        this.missions = data;
        this.applyFilters(); 
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Erreur API:', err);
        this.loading = false;
        this.cd.detectChanges();
      }
    });
      setTimeout(() => {
          Swal.fire({
            title: 'Succès!',
            text: 'Mission ajoutée avec succès',
            icon: 'success',
            timer: 1000,
            showConfirmButton: false,
          });
        }, 300);
      this.closeMissionModal();
    },
    error: (error) => {
      console.error(error);
      // Message d'erreur personnalisé selon le type d'erreur
            let errorMessage = 'Une erreur est survenue lors de la création';
            
            if (error.status === 400) {
              errorMessage = 'Données invalides. Vérifiez les champs saisis.';
            } else if (error.status === 409) {
              errorMessage = 'Mission existe déjà.';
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

  // =============================
  // FILTRES
  // =============================

  searchTerm: string = '';
  statusFilter: string = '';
  locationFilter: string = '';

  statusOptions: string[] = ['Planifiée', 'En cours', 'Terminée', 'Annulée'];
  locationOptions: string[] = ['Siège', 'Agence Paris', 'Agence Lyon', 'Agence Marseille', 'Client'];

  applyFilters(): void {
    this.filteredMissions = this.missions.filter(mission => {

      const matchesSearch =
        this.searchTerm === '' ||
        mission.title?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        mission.description?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        mission.location?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        mission.mission_id?.toString().includes(this.searchTerm);

      const matchesStatus =
        this.statusFilter === '' ||
        mission.status === this.statusFilter;

      const matchesLocation =
        this.locationFilter === '' ||
        mission.location === this.locationFilter;

      return matchesSearch && matchesStatus && matchesLocation;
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
    this.totalPages = Math.ceil(this.filteredMissions.length / this.itemsPerPage);
    if (this.totalPages === 0) this.totalPages = 1;
  }

  get paginatedMissions(): any[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredMissions.slice(startIndex, startIndex + this.itemsPerPage);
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
      'Planifiée': 'badge-info',
      'En cours': 'badge-warning',
      'Terminée': 'badge-success',
      'Annulée': 'badge-danger'
    };

    return classes[status] || 'badge-secondary';
  }

  // =============================
  // MODAL STATUT
  // =============================

  showStatusModal = false;
  newStatus = '';

  openStatusModal(mission: any): void {
    this.selectedMission = mission;
    this.newStatus = mission.status;
    this.showStatusModal = true;
  }

  closeStatusModal(): void {
    this.showStatusModal = false;
    this.selectedMission = null;
    this.newStatus = '';
  }
  closeEditMissionModal():void{
    this.showEditMissionModal=false;
  }
  openEditMissionModal(mission:any):void{
     this.selectedMission = { ...mission};
    this.showEditMissionModal=true;
  }
 
  // =============================
  // UTILS
  // =============================

  min(a: number, b: number): number {
    return Math.min(a, b);
  }

 updateMission(): void {
  // Format start_date and end_date for MySQL
  const missionToUpdate = { ...this.selectedMission };

  missionToUpdate.start_date = this.formatDateForMySQL(missionToUpdate.start_date);
  missionToUpdate.end_date = this.formatDateForMySQL(missionToUpdate.end_date);

  this.missionService.updateMission(this.selectedMission.id, missionToUpdate)
    .subscribe({
      next: (res) => {
        console.log('Mission updated:', res);

        this.closeEditMissionModal();

        // reload data
        this.loadMissions();

        // alert success (SweetAlert)
        Swal.fire({
          title: 'Succès',
          text: 'Mission mise à jour avec succès',
          icon: 'success'
        });
      },
      error: (err) => {
        console.error('Error:', err);

        Swal.fire({
          title: 'Erreur',
          text: err.error?.message || 'Erreur serveur',
          icon: 'error'
        });
      }
    });
}

// Add this helper method in the same component
formatDateForMySQL(date: string | Date): string {
  const d = new Date(date);
  const yyyy = d.getFullYear();
  const mm = ('0' + (d.getMonth() + 1)).slice(-2);
  const dd = ('0' + d.getDate()).slice(-2);
  const hh = ('0' + d.getHours()).slice(-2);
  const mi = ('0' + d.getMinutes()).slice(-2);
  const ss = ('0' + d.getSeconds()).slice(-2);

  return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
}

}