import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../services/dashboard.service';
import { Member, SourceDistribution } from '../../models/dashboard.models';

@Component({
  selector: 'app-claims-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './claims-detail.component.html'
})
export class ClaimsDetailComponent implements OnInit {
  distributions: SourceDistribution[] = [];
  closedClaims: Member[] = [];
  openClaimCount = 0;
  closedClaimCount = 0;

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.dashboardService.getSourceDistributions().subscribe(d => {
        this.distributions = d;
    });
    this.dashboardService.getAllPatients().subscribe(patients => {
      this.openClaimCount = patients.filter(p => p.claim === 'open').length;
      this.closedClaimCount = patients.filter(p => p.claim === 'closed').length;
    });
    this.dashboardService.getClosedClaims().subscribe(claims => this.closedClaims = claims);
  }
}
