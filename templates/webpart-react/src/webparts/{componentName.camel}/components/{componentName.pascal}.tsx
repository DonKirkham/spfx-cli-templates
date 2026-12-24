import * as React from 'react';
import styles from './<%= componentName.pascal %>.module.scss';
import { I<%= componentName.pascal %>Props } from './I<%= componentName.pascal %>Props';
import { escape } from '@microsoft/sp-lodash-subset';

export default class <%= componentName.pascal %> extends React.Component<I<%= componentName.pascal %>Props, {}> {
  public render(): React.ReactElement<I<%= componentName.pascal %>Props> {
    return (
      <div className={ styles.<%= componentName.camel %> }>
        <div className={ styles.container }>
          <div className={ styles.row }>
            <div className={ styles.column }>
              <span className={ styles.title }>Welcome to SharePoint!</span>
              <p className={ styles.subTitle }>Customize SharePoint experiences using Web Parts.</p>
              <p className={ styles.description }>{escape(this.props.description)}</p>
              <a href="https://aka.ms/spfx" className={ styles.button }>
                <span className={ styles.label }>Learn more</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
