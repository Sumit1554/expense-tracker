import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Popup } from './shared/popup/popup';
import { Footer } from './shared/footer/footer';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Popup, Footer],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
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
}