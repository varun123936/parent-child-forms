import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeSwitchService {

  
//  private renderer: Renderer2;

//   constructor(rendererFactory: RendererFactory2) {
//     this.renderer = rendererFactory.createRenderer(null, null);
//   }

//   setTheme(themeClass: string) {
//     this.renderer.setAttribute(document.body, 'class', themeClass);
//   }

  constructor() { }

  
setTheme(themeName: string) {
    document.body.className = '';
    document.body.classList.add(themeName);
  }

}
