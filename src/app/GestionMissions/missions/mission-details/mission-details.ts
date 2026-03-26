import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { MissionService } from '../../../services/mission-service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-mission-details',
  standalone: false,
  templateUrl: './mission-details.html',
  styleUrls: ['./mission-details.css'],
})
export class MissionDetails implements OnInit {
  missionId: any = null;
  mission: any = null;
  assignedEmployees: any[] = [];
  availableEmployees: any[] = [];
  loading: boolean = false;
  showAssignModal: boolean = false;
  selectedEmployeeId: number | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: MissionService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe((params: any) => {
      this.missionId = params['id'];
      if (this.missionId) {
        this.loadMissionWithEmployees();
        this.loadAvailableEmployees();
        this.cdr.detectChanges();
      }
    });
  }

  loadMissionWithEmployees() {
  this.apiService.getMissionWithEmployees(this.missionId).subscribe({
    next: (data) => {
      this.mission = data;           // assign mission data
      this.assignedEmployees = data.employees || []; 
      console.log('Mission loaded:', data);
      this.cdr.detectChanges();      // force Angular to update the view
    },
    error: (err) => console.error(err)
  });
}

loadAvailableEmployees() {
  this.apiService.getAvailableEmployees().subscribe({
    next: (response) => {
      this.availableEmployees = (response as any).data;
      console.log("Liste des employés disponibles :", this.availableEmployees);
      this.cdr.detectChanges(); // force update
    },
    error: (err) => console.error(err)
  });
}

  // Assign selected employee to mission
  assignEmployee(): void {
    if (!this.selectedEmployeeId) return;

    this.apiService.assignEmployeeToMission(this.missionId, this.selectedEmployeeId)
      .subscribe({
        next: (res: any) => {
          // reload mission details to update assigned employees
          this.loadMissionWithEmployees();
          this.closeAssignModal();
        },
        error: (err: any) => {
          console.error('Error assigning employee:', err);
        },
      });
  }

  // Export mission details to PDF
  async exportToPDF(): Promise<void> {
    const element = document.getElementById('mission-details-content');
    if (!element) return;

    try {
      const canvas = await html2canvas(element, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF();
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`mission_${this.mission?.id || 'details'}.pdf`);
    } catch (error) {
      console.error('PDF error:', error);
    }
  }

  // Modal controls
  openAssignModal(): void {
    this.showAssignModal = true;
  }

  closeAssignModal(): void {
    this.showAssignModal = false;
    this.selectedEmployeeId = null;
  }

  // Navigation
  goBack(): void {
    this.router.navigate(['/missions']);
  }

  // Status badge classes
  getStatusClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'pending': return 'badge-pending';
      case 'in progress': return 'badge-in-progress';
      case 'completed': return 'badge-completed';
      default: return 'badge-default';
    }
  }

   removeEmployee(employeeId: number) {

    Swal.fire({
      title: 'Êtes-vous sûr ?',
      text: "Cet employé sera retiré de la mission !",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Oui, supprimer',
      cancelButtonText: 'Annuler'
    }).then((result) => {

      if (result.isConfirmed) {

        this.apiService
          .removeEmployeeFromMission(this.missionId, employeeId)
          .subscribe({
            next: (res) => {

              Swal.fire(
                'Supprimé !',
                res.message || 'Employé retiré avec succès',
                'success'
              );

              // 🔄 Recharger les données
              this.loadMissionWithEmployees();
              this.cdr.detectChanges(); 

            },
            error: (err) => {
              Swal.fire(
                'Erreur !',
                err.error?.message || 'Une erreur est survenue',
                'error'
              );
            }
          });

      }

    });
}}