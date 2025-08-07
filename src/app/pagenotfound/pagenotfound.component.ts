import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-pagenotfound',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pagenotfound.component.html',
  styleUrl: './pagenotfound.component.css'
})
export class PagenotfoundComponent {

  constructor(private route: ActivatedRoute){}
message: string | null = null;
  ngOnInit(): void {
      this.route.params.subscribe((params:any) => {
          this.message = params.message;
      });
  }

}
