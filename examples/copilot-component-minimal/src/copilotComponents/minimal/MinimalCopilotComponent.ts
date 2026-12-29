import { BaseCopilotComponent } from '@microsoft/sp-copilot-component';

import type { IMinimalCopilotComponentProperties } from './MinimalCopilotComponentProperties';

export default class MinimalCopilotComponent extends BaseCopilotComponent<IMinimalCopilotComponentProperties> {
  protected render(): void {
    this.context.domElement.textContent = this.properties.message;
  }
}
