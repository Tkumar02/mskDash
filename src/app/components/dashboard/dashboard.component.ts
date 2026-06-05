import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../services/dashboard.service';
import { HeadlineStats, HistoricalTrend } from '../../models/dashboard.models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit {
  stats?: HeadlineStats | null;
  trends: HistoricalTrend[] = [];

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.dashboardService.getHeadlineStats().subscribe(s => this.stats = s);
    this.dashboardService.getHistoricalTrends().subscribe(t => this.trends = t);
  }

  get preAuthTotal(): number {
    if (!this.stats) {
      return 0;
    }

    return this.stats.awaitingPreAuthNew + this.stats.awaitingPreAuthExisting;
  }

  get pmiShare(): number {
    if (!this.stats || this.stats.totalOpenClaims === 0) {
      return 0;
    }

    return Math.round((this.stats.pmiPathwayCount / this.stats.totalOpenClaims) * 100);
  }

  get abcShare(): number {
    if (!this.stats || this.stats.totalOpenClaims === 0) {
      return 0;
    }

    return Math.round((this.stats.abcPathwayCount / this.stats.totalOpenClaims) * 100);
  }

  get pendingShare(): number {
    if (!this.stats || this.stats.totalOpenClaims === 0) {
      return 0;
    }

    const pendingCount = this.stats.awaitingPreAuthNew + this.stats.awaitingPreAuthExisting;
    return Math.round((pendingCount / this.stats.totalOpenClaims) * 100);
  }

  get latestTrend(): HistoricalTrend | undefined {
    return this.trends[0];
  }
}
