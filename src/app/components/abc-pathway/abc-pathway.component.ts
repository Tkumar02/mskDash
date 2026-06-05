import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../services/dashboard.service';
import { AbcPathwayStats, PathwayDrilldown } from '../../models/dashboard.models';

@Component({
  selector: 'app-abc-pathway',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './abc-pathway.component.html'
})
export class AbcPathwayComponent implements OnInit {
  stats?: AbcPathwayStats | null;
  activeDrilldown: 'none' | 'physio' | 'consultation' | 'diagnostic' = 'none';

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.dashboardService.getAbcPathwayData().subscribe(s => this.stats = s);
  }

  toggleDrilldown(view: 'physio' | 'consultation' | 'diagnostic'): void {
    if (this.activeDrilldown === view) {
      this.activeDrilldown = 'none';
    } else {
      this.activeDrilldown = view;
    }
  }

  getDrilldownPieStyles(drilldown: PathwayDrilldown | undefined): { [key: string]: string } {
    if (!drilldown) return {};
    const total = drilldown.segment1Count + drilldown.segment2Count + (drilldown.segment3Count || 0) + drilldown.noneCount;
    if (total === 0) return {};

    const p1 = (drilldown.segment1Count / total) * 100;
    const p2 = (drilldown.segment2Count / total) * 100;
    const p3 = ((drilldown.segment3Count || 0) / total) * 100;

    return {
      'background': `conic-gradient(var(--secondary-color) ${p1}%, #14b8a6 ${p1}% ${p1 + p2}%, var(--accent-color) ${p1 + p2}% ${p1 + p2 + p3}%, #e2e8f0 ${p1 + p2 + p3}% 100%)`
    };
  }
}
