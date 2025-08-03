import React from 'react';
import './Card.css';

export default class Card extends React.Component {
  render() {
    let className = ['Card'];
    const status = this.props.status || 'backlog'; // Default to backlog if no status
    
    if (status === 'backlog') {
      className.push('Card-grey');
    } else if (status === 'in-progress') {
      className.push('Card-blue');
    } else if (status === 'complete') {
      className.push('Card-green');
    }
    
    return (
      <div className={className.join(' ')} data-id={this.props.id} data-status={status}>
        <div className="Card-title">{this.props.name}</div>
        <div className="Card-description">{this.props.description}</div>
      </div>
    );
  }
}