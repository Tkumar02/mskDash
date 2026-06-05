import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { DashboardService } from '../../services/dashboard.service';
import { Member } from '../../models/dashboard.models';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './search.component.html'
})
export class SearchComponent implements OnInit {
  query: string = '';
  results: Member[] = [];
  loading: boolean = true;

  constructor(private route: ActivatedRoute, private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const memberNo = params['memberNo'];
      const claimNo = params['claimNo'];
      this.performSearch(memberNo, claimNo);
    });
  }

  performSearch(memberNo: string, claimNo: string): void {
    this.loading = true;
    this.dashboardService.searchPatients(memberNo, claimNo).subscribe(results => {
      this.results = results;
      this.loading = false;
    });
  }
}
