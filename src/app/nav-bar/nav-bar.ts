import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'nav-bar',
  standalone: false,
  templateUrl: './nav-bar.html',
  styleUrl: './nav-bar.css',
})
export class NavBar {
constructor(private router: Router) {}
 goToMissions(): void {
    this.router.navigate(['/Missions']);
   
  }
  goToPersonnel(): void {
    this.router.navigate(['/Personnel']);
   
  } 
}
