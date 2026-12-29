import { Component, inject } from '@angular/core';
import { PopupService } from '../../core/services/popup.service';

// Purpose: only draws the popup
@Component({
  selector: 'app-popup',
  templateUrl: './popup.html',
  styleUrl: './popup.css'
})
export class Popup {
  popup = inject(PopupService);
}
