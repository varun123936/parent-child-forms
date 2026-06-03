import { Directive, ElementRef, HostListener, Input, Renderer2 } from '@angular/core';

@Directive({
  selector: '[appToolTip]'
})
export class ToolTipDirective {

  constructor(private el: ElementRef, private renderer: Renderer2) {}
  @Input('appTooltip') tooltipContent = '';

  @HostListener('mouseover')
  onMouseOver(){
    console.log("Mouse in")
  }

   @HostListener('mouseout')
  onMouseOut(){
    console.log("Mouse out")
  }

  createToolTip(): HTMLElement {
  const tooltip = this.renderer.createElement('div');
  const text = this.renderer.createText(this.tooltipContent);

  this.renderer.appendChild(tooltip, text);
  this.renderer.addClass(tooltip, 'toolTipMy');
  this.renderer.setStyle(tooltip, 'position', 'absolute');

  return tooltip;
}
}
