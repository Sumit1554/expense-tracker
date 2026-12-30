// import { ApplicationConfig } from '@angular/core';
// import { provideHttpClient } from '@angular/common/http';

// export const appConfig: ApplicationConfig = {
//   // Purpose: switch on HttpClient, used to call APIs
//   providers: [provideHttpClient()]
// };

import { ApplicationConfig } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(),     // for calling the API
    provideRouter(routes)    // for moving between pages
  ]
};