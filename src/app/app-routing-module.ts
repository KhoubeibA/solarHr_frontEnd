import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Employees } from './GestionEmployees/employees/employees';
import { Missions } from './GestionMissions/missions/missions';
import { MissionDetails } from './GestionMissions/missions/mission-details/mission-details';

const routes: Routes = [
   { path: '', redirectTo: '/Missions', pathMatch: 'full' },
  { path: 'Personnel', component: Employees },
  { path: 'Missions', component: Missions},
  { path: 'MissionDetails/:id', component: MissionDetails},
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
