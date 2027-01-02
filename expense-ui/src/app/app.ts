import { Component, inject, signal } from '@angular/core';
//import { Router, RouterOutlet } from '@angular/router';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { Popup } from './shared/popup/popup';
import { Footer } from './shared/footer/footer';
import { Sidebar } from './shared/sidebar/sidebar';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Popup, Footer, Sidebar],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  menuOpen = signal(false);
  auth = inject(AuthService);
  //private router = inject(Router);

  // remember and switch the theme
  dark = signal(localStorage.getItem('theme') !== 'light');

  constructor() {
    document.body.classList.toggle('light', !this.dark());
  }

  toggleTheme() {
    this.dark.update(value => !value);
    document.body.classList.toggle('light', !this.dark());
    localStorage.setItem('theme', this.dark() ? 'dark' : 'light');
  }

  // logout() {
  //   this.auth.logout();
  //   this.router.navigateByUrl('/login');
  // }
}