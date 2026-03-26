import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule, provideClientHydration, withEventReplay } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { AppBar } from './app-bar/app-bar';
import { NavBar } from './nav-bar/nav-bar';
import { FormsModule } from '@angular/forms';
import { Employees } from './GestionEmployees/employees/employees';
import {HttpClientModule } from '@angular/common/http';
import { Missions } from './GestionMissions/missions/missions';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MissionDetails } from './GestionMissions/missions/mission-details/mission-details';

@NgModule({
  declarations: [
    App,
    AppBar,
    NavBar,
    Employees,
    Missions,
    MissionDetails
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    HttpClientModule,
    FormsModule,     
    CommonModule,
    RouterModule

  ],
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideClientHydration(withEventReplay())
  ],
  bootstrap: [App]
})
export class AppModule { }
