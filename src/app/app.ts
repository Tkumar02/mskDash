import { Component, ViewEncapsulation } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
  encapsulation: ViewEncapsulation.None
})
export class AppComponent {
  title = 'MSK Dashboard';

  constructor(private router: Router) {}

  onSearch(memberNo: string, claimNo: string): void {
    if (memberNo && claimNo) {
      this.router.navigate(['/search', memberNo, claimNo]);
    } else {
      alert('Please enter both Member Number and Claim Number');
    }
  }
}
