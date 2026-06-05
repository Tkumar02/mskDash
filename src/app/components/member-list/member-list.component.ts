import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Member } from '../../models/dashboard.models';

@Component({
  selector: 'app-member-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './member-list.component.html'
})
export class MemberListComponent {
  @Input() members: Member[] = [];
  @Input() title: string = 'Member List';
  @Output() memberSelected = new EventEmitter<Member>();

  selectMember(member: Member): void {
    this.memberSelected.emit(member);
  }
}
