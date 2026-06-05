import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../services/dashboard.service';
import { PmiHospitalStats, Member, Hospital } from '../../models/dashboard.models';
import { MemberListComponent } from '../member-list/member-list.component';

@Component({
  selector: 'app-pmi-hospital',
  standalone: true,
  imports: [CommonModule, MemberListComponent],
  templateUrl: './pmi-hospital.component.html'
})
export class PmiHospitalComponent implements OnInit {
  stats?: PmiHospitalStats | null;
  hospitals: Hospital[] = [];
  selectedHospitalIds: Set<string> = new Set();
  
  // Computed values for the 5 status cards based on selection
  filteredStats = {
    inTolerance: 0,
    outTolerance: 0,
    procedure: 0,
    diagnostic: 0,
    followUp: 0
  };

  showView: 'none' | 'consultation' | 'diagnostic' | 'procedure' | 'followup' = 'none';
  selectedMember?: Member;

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.dashboardService.getPmiHospitalStats().subscribe(s => this.stats = s);
    this.dashboardService.getHospitals().subscribe(h => {
      this.hospitals = h;
      this.updateFilteredStats();
    });
  }

  toggleHospital(hospital: Hospital): void {
    if (this.selectedHospitalIds.has(hospital.id)) {
      this.selectedHospitalIds.delete(hospital.id);
    } else {
      this.selectedHospitalIds.add(hospital.id);
    }
    this.updateFilteredStats();
    this.selectedMember = undefined;
  }

  updateFilteredStats(): void {
    const selectedHospitals = this.getSelectedHospitals();
    
    this.filteredStats = selectedHospitals.reduce((acc, h) => ({
      inTolerance: acc.inTolerance + h.awaitingInTolerance,
      outTolerance: acc.outTolerance + h.awaitingOutTolerance,
      procedure: acc.procedure + h.awaitingProcedure,
      diagnostic: acc.diagnostic + h.awaitingDiagnostic,
      followUp: acc.followUp + h.awaitingFollowUp
    }), { inTolerance: 0, outTolerance: 0, procedure: 0, diagnostic: 0, followUp: 0 });

    // If no hospitals selected, show overall totals (or 0 as per user preference, 
    // but usually "none" means "all" in dashboards, however user said "if they are all clicked you see combined", 
    // implying selection is active. Let's show 0 if none selected for clarity of filtering.)
  }

  getSelectedHospitals(): Hospital[] {
    if (this.selectedHospitalIds.size === 0) return [];
    return this.hospitals.filter(h => this.selectedHospitalIds.has(h.id));
  }

  getFilteredMembers(type: 'consultation' | 'diagnostic' | 'procedure' | 'followup'): Member[] {
    const selected = this.getSelectedHospitals();
    let members: Member[] = [];
    selected.forEach(h => {
      h.members.forEach((m: any) => {
        if (type === m.awaiting) members.push(m);
      });
    });
    return members;
  }

  toggleView(view: string): void {
    const validView = view as 'none' | 'consultation' | 'diagnostic' | 'procedure' | 'followup';
    if (this.showView === validView) {
      this.showView = 'none';
    } else {
      this.showView = validView;
    }
    this.selectedMember = undefined;
  }

  selectMember(member: Member): void {
    this.selectedMember = member;
    setTimeout(() => {
      const element = document.getElementById('member-detail');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  }

  closeMemberDetail(): void {
    this.selectedMember = undefined;
  }

  isHospitalSelected(id: string): boolean {
    return this.selectedHospitalIds.has(id);
  }
}
