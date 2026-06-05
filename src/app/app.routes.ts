import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ClaimsDetailComponent } from './components/claims-detail/claims-detail.component';
import { AbcPathwayComponent } from './components/abc-pathway/abc-pathway.component';
import { PmiHospitalComponent } from './components/pmi-hospital/pmi-hospital.component';
import { SearchComponent } from './components/search/search.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'claims', component: ClaimsDetailComponent },
  { path: 'abc-pathway', component: AbcPathwayComponent },
  { path: 'pmi-hospital', component: PmiHospitalComponent },
  { path: 'search/:memberNo/:claimNo', component: SearchComponent },
];
